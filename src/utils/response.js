export const jsonResponse = (data, status = 200) =>
    new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" },
    });

export const badRequest = (message) => jsonResponse({ message }, 400);

export const unauthorized = (message = "Unauthorized") => jsonResponse({ message }, 401);

export const forbidden = (message = "Forbidden") => jsonResponse({ message }, 403);

export const notFound = (message = "Not found") => jsonResponse({ message }, 404);

export const serverError = (message = "Server error") => jsonResponse({ message }, 500);
