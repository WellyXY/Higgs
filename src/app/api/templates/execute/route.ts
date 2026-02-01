import { NextRequest, NextResponse } from 'next/server';
import { getClient, initDB } from '@/lib/db';
import { generateImageFromImage } from '@/lib/services/seedream';

const PARROT_API_KEY = process.env.PARROT_API_KEY;
const PARROT_API_URL = process.env.PARROT_API_URL;

interface PipelineStep {
  type: 'generate_image' | 'generate_video';
  prompt: string;
  model?: string;
  aspectRatio?: string;
  inputSource?: 'user_image' | 'previous_step';
}

interface ParrotResponse {
  video?: {
    url?: string;
    resultUrl?: string;
  };
  resultUrl?: string;
  url?: string;
  error?: {
    message: string;
  };
}

interface StepResult {
  stepIndex: number;
  type: 'generate_image' | 'generate_video';
  imageData?: Buffer;
  imageType?: string;
  videoUrl?: string;
}

// Generate video from image data
async function generateVideoFromImageData(
  imageData: Buffer,
  imageType: string,
  prompt: string
): Promise<string> {
  if (!PARROT_API_KEY || !PARROT_API_URL) {
    throw new Error('Parrot API configuration is missing');
  }

  const imageBase64 = imageData.toString('base64');
  const imageDataUrl = `data:${imageType};base64,${imageBase64}`;

  const response = await fetch(PARROT_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${PARROT_API_KEY}`,
    },
    body: JSON.stringify({
      image: imageDataUrl,
      promptText: prompt,
    }),
  });

  const result: ParrotResponse = await response.json();

  if (!response.ok || result.error) {
    throw new Error(result.error?.message || 'Failed to generate video');
  }

  const videoUrl = result.video?.url || result.video?.resultUrl || result.resultUrl || result.url;

  if (!videoUrl) {
    throw new Error('No video URL returned from API');
  }

  return videoUrl;
}

// POST - Execute a template pipeline with user image
export async function POST(request: NextRequest) {
  await initDB();

  const formData = await request.formData();
  const templateId = formData.get('templateId') as string;
  const userImage = formData.get('userImage') as File | null;

  if (!templateId) {
    return NextResponse.json(
      { error: 'Template ID 為必填' },
      { status: 400 }
    );
  }

  if (!userImage) {
    return NextResponse.json(
      { error: '用戶圖片為必填' },
      { status: 400 }
    );
  }

  const client = await getClient();
  try {
    // Get template with pipeline
    const templateResult = await client.query(
      `SELECT id, title, pipeline FROM templates WHERE id = $1`,
      [templateId]
    );

    if (templateResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Template 不存在' },
        { status: 404 }
      );
    }

    const template = templateResult.rows[0];
    // Parse pipeline - handle both string (SQLite) and object (PostgreSQL) formats
    let pipeline: PipelineStep[] = [];
    if (template.pipeline) {
      if (typeof template.pipeline === 'string') {
        pipeline = JSON.parse(template.pipeline);
      } else {
        pipeline = template.pipeline as PipelineStep[];
      }
    }

    if (pipeline.length === 0) {
      return NextResponse.json(
        { error: 'Template 沒有設定 Pipeline' },
        { status: 400 }
      );
    }

    // Convert user image to base64
    const userImageBytes = await userImage.arrayBuffer();
    const userImageData = Buffer.from(userImageBytes);
    const userImageType = userImage.type || 'image/png';
    const userImageBase64 = userImageData.toString('base64');

    // Execute pipeline steps
    const stepResults: StepResult[] = [];

    for (let i = 0; i < pipeline.length; i++) {
      const step = pipeline[i];

      // Determine input source
      let inputImageData: Buffer;
      let inputImageType: string;
      let inputImageBase64: string;

      if (step.inputSource === 'previous_step' && i > 0) {
        // Use previous step's output
        const prevResult = stepResults[i - 1];
        if (prevResult.type === 'generate_image' && prevResult.imageData) {
          inputImageData = prevResult.imageData;
          inputImageType = prevResult.imageType || 'image/png';
          inputImageBase64 = inputImageData.toString('base64');
        } else {
          // Previous step was video or failed, use user image
          inputImageData = userImageData;
          inputImageType = userImageType;
          inputImageBase64 = userImageBase64;
        }
      } else {
        // Default: use user_image
        inputImageData = userImageData;
        inputImageType = userImageType;
        inputImageBase64 = userImageBase64;
      }

      if (step.type === 'generate_image') {
        // img2img generation
        const result = await generateImageFromImage(
          inputImageBase64,
          step.prompt,
          step.aspectRatio || '1:1'
        );

        stepResults.push({
          stepIndex: i,
          type: 'generate_image',
          imageData: result.imageData,
          imageType: result.imageType,
        });

      } else if (step.type === 'generate_video') {
        // Video generation
        const videoUrl = await generateVideoFromImageData(
          inputImageData,
          inputImageType,
          step.prompt
        );

        stepResults.push({
          stepIndex: i,
          type: 'generate_video',
          videoUrl,
        });
      }
    }

    // Increment use count
    await client.query(
      `UPDATE templates SET use_count = use_count + 1 WHERE id = $1`,
      [templateId]
    );

    // Prepare response
    const lastResult = stepResults[stepResults.length - 1];
    let responseData: {
      executionId: string;
      status: string;
      result: {
        type: 'image' | 'video';
        url?: string;
        data?: string;
      };
      steps: Array<{
        stepIndex: number;
        type: string;
        hasImage?: boolean;
        videoUrl?: string;
      }>;
    };

    const executionId = crypto.randomUUID();

    if (lastResult.type === 'generate_video' && lastResult.videoUrl) {
      responseData = {
        executionId,
        status: 'completed',
        result: {
          type: 'video',
          url: lastResult.videoUrl,
        },
        steps: stepResults.map((r) => ({
          stepIndex: r.stepIndex,
          type: r.type,
          hasImage: r.type === 'generate_image' && !!r.imageData,
          videoUrl: r.videoUrl,
        })),
      };
    } else if (lastResult.type === 'generate_image' && lastResult.imageData) {
      // Return image as base64 data URL
      const imageBase64 = lastResult.imageData.toString('base64');
      const dataUrl = `data:${lastResult.imageType};base64,${imageBase64}`;

      responseData = {
        executionId,
        status: 'completed',
        result: {
          type: 'image',
          data: dataUrl,
        },
        steps: stepResults.map((r) => ({
          stepIndex: r.stepIndex,
          type: r.type,
          hasImage: r.type === 'generate_image' && !!r.imageData,
          videoUrl: r.videoUrl,
        })),
      };
    } else {
      return NextResponse.json(
        { error: 'Pipeline 執行失敗，無結果' },
        { status: 500 }
      );
    }

    return NextResponse.json(responseData);

  } catch (error) {
    console.error('Pipeline execution error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Pipeline 執行失敗' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
