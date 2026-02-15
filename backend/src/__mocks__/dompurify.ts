// Mock DOMPurify for Jest tests
const mockSanitize = (dirty: string, config?: any): string => {
  if (!dirty) return '';
  
  // Simple mock implementation
  if (config?.ALLOWED_TAGS?.length === 0) {
    // Strip all HTML tags for plain text
    return dirty.replace(/<[^>]*>/g, '');
  }
  
  // For HTML sanitization with allowed tags
  if (config?.ALLOWED_TAGS) {
    let result = dirty;
    
    // Remove script tags
    result = result.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Remove event handlers (onclick, onerror, etc.)
    result = result.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
    
    // Remove javascript: URLs
    result = result.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, '');
    
    return result;
  }
  
  // Default: return as-is
  return dirty;
};

export default function createDOMPurify() {
  return {
    sanitize: mockSanitize,
  };
}
