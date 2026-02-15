// Mock file-type for Jest tests
export async function fileTypeFromBuffer(buffer: Buffer): Promise<{ mime: string; ext: string } | undefined> {
  // Simple mock based on file signatures (magic bytes)
  const signature = buffer.toString('hex', 0, 4);
  
  // JPEG
  if (signature.startsWith('ffd8ff')) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  
  // PNG
  if (signature.startsWith('89504e47')) {
    return { mime: 'image/png', ext: 'png' };
  }
  
  // GIF
  if (signature.startsWith('47494638')) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  
  // WebP
  if (buffer.toString('hex', 0, 12).includes('57454250')) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  
  // PDF
  if (signature.startsWith('25504446')) {
    return { mime: 'application/pdf', ext: 'pdf' };
  }
  
  // DOC/DOCX (simplified - just check for common patterns)
  if (signature.startsWith('504b0304')) {
    // This is a ZIP file, could be DOCX
    return { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' };
  }
  
  if (signature.startsWith('d0cf11e0')) {
    // This is an OLE file, could be DOC
    return { mime: 'application/msword', ext: 'doc' };
  }
  
  return undefined;
}
