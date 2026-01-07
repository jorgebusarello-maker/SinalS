
import React, { useState, useCallback } from 'react';
import { FileUp } from './Icons';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  imageUrls: string[] | null;
  fileType?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, imageUrls, fileType }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  if (imageUrls && imageUrls.length > 0) {
    return (
      <div className="w-full">
        <p className="text-sm font-medium text-gray-700 mb-2">Pré-visualização do Projeto ({imageUrls.length} {imageUrls.length > 1 ? 'páginas' : 'página'}):</p>
        <div className="mt-1 w-full rounded-md border-2 border-dashed border-gray-300 p-2 bg-gray-50">
           <div className="flex overflow-x-auto space-x-4 py-2">
            {imageUrls.map((url, index) => (
              <div key={index} className="flex-shrink-0 w-48 text-center bg-white p-2 rounded-lg shadow-sm">
                <img src={url} alt={`Preview da página ${index + 1}`} className="w-full h-auto object-contain rounded-md border" />
                <p className="text-xs text-gray-600 mt-2">Página {index + 1}</p>
              </div>
            ))}
           </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${
        isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
      } border-dashed rounded-md transition-colors`}
    >
      <div className="space-y-1 text-center">
        <FileUp className="mx-auto h-12 w-12 text-gray-400" />
        <div className="flex text-sm text-gray-600">
          <label
            htmlFor="file-upload"
            className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
          >
            <span>Carregue um arquivo</span>
            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,application/pdf" />
          </label>
          <p className="pl-1">ou arraste e solte</p>
        </div>
        <p className="text-xs text-gray-500">PNG, JPG, PDF</p>
      </div>
    </div>
  );
};
