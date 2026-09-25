// Vercel Serverless Function for /api/users/:id/posts
// Alias to posts controller - handles user posts with pagination

export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Only allow GET requests
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { id } = req.query;
        const { page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        if (!id) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        // Forward to users/:id/posts endpoint on backend
        const backendUrl = process.env.BACKEND_API_URL || 'http://localhost:3001';
        
        const response = await fetch(`${backendUrl}/api/users/${id}/posts?page=${pageNum}&limit=${limitNum}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Backend API returned ${response.status}`);
        }

        const data = await response.json();
        return res.status(200).json(data);
    } catch (error) {
        console.error('Error fetching user posts:', error);
        // Return empty array as fallback to prevent frontend crashes
        return res.status(200).json({
            posts: [],
            total: 0,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 20
        });
    }
}
