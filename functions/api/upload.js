/**
 * 处理 CORS 预检请求
 */
export async function onRequestOptions(context) {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Authorization, Content-Type',
            'Access-Control-Max-Age': '86400',
        },
    });
}

/**
 * 处理文件上传的 POST 请求
 */
export async function onRequestPost({ request, env }) {
    // 从请求中获取环境变量和上下文
    const { R2_BUCKET, AUTH_TOKEN, R2_PUBLIC_DOMAIN } = env;

    const authHeader = request.headers.get('Authorization');
    const expectedToken = `Bearer ${AUTH_TOKEN}`;

    if (!AUTH_TOKEN || !authHeader || authHeader !== expectedToken) {
        return new Response(JSON.stringify({ error: 'Unauthorized.' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || typeof file === 'string') {
            throw new Error("No file found in the form data or the 'file' field is not a file.");
        }

        const fileData = await file.arrayBuffer();
        const fileExtension = getFileExtension(file.name);
        const randomFileName = generateRandomHex(32);
        const newFileNameWithExt = fileExtension ? `${randomFileName}.${fileExtension}` : randomFileName;

        const date = new Date();
        const yyyymmdd = `${date.getUTCFullYear()}${String(date.getUTCFullPath() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`;

        const objectKey = `${yyyymmdd}/${newFileNameWithExt}`;

        await R2_BUCKET.put(objectKey, fileData, {
            httpMetadata: {
                contentType: file.type || 'application/octet-stream',
            },
        });

        let publicUrl = null;
        if (R2_PUBLIC_DOMAIN) {
            publicUrl = `${R2_PUBLIC_DOMAIN}/${objectKey}`;
        }

        const successResponse = {
            success: true,
            message: 'File uploaded successfully.',
            objectKey: objectKey,
            url: publicUrl,
        };

        return new Response(JSON.stringify(successResponse), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('Upload error:', error);
        const errorResponse = {
            success: false,
            error: error.message || 'An internal server error occurred.',
        };
        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}


// --- 辅助函数 ---
function getFileExtension(filename) {
    if (!filename || !filename.includes('.')) return '';
    return filename.split('.').pop().toLowerCase();
}

function generateRandomHex(length) {
    const array = new Uint8Array(length / 2);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}