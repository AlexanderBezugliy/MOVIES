import { clerkClient } from "@clerk/express";



export const protectAdmin = async (request, response, next) => {
    try {
        const { userId } = request.auth();

        const user = await clerkClient.users.getUser(userId);

        if (user.privateMetadata.role !== 'admin') {
            return response.json({ success: false, message: 'not autorized' })
        }

        next();

    } catch (error) {
        return response.json({ success: false, message: 'not autorized' })
    }
} 