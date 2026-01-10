const helper = {
    getCookie: (key) => {
        try {
            // Check if document is available (for SSR environments)
            if (typeof document === 'undefined') return null;
            
            // Split the cookie string into an array of key-value pairs
            const cookies = document.cookie.split(';');
            // Find cookie by key and return its value
            const cookie = cookies.find(c => c.trim().startsWith(`${key}=`));
            if (!cookie) return null;
            // Properly decode the cookie value
            return decodeURIComponent(cookie.split('=')[1].trim());
        } catch (err) {
            console.error('Error getting cookie:', err);
            return null;
        }
    }
};

export default helper;