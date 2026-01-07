
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Loader } from './components/Loader';
import { analyzeSignageProject } from './services/geminiService';
import type { AnalysisResult } from './types';
import { TrafficCone, PaintBucket, AlertTriangle, FileUp } from './components/Icons';
import * as pdfjsLib from 'pdfjs-dist';

// Define o workerSrc para pdf.js para carregar de um CDN
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.5.136/build/pdf.worker.min.mjs';


export default function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrls, setImageDataUrls] = useState<string[] | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [processingMessage, setProcessingMessage] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setImageFile(file);
    setAnalysisResult(null);
    setError(null);
    setImageDataUrls(null);
    setProcessingMessage('Iniciando processamento...');

    if (file.type === 'application/pdf') {
        try {
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const typedArray = new Uint8Array(event.target.result as ArrayBuffer);
                    const pdf = await pdfjsLib.getDocument(typedArray).promise;
                    const numPages = pdf.numPages;
                    const pageDataUrls: string[] = [];

                    for (let i = 1; i <= numPages; i++) {
                        setProcessingMessage(`Processando página ${i} de ${numPages}...`);
                        const page = await pdf.getPage(i);
                        const viewport = page.getViewport({ scale: 2.0 });
                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.height = viewport.height;
                        canvas.width = viewport.width;

                        if (!context) {
                            throw new Error('Não foi possível obter o contexto do canvas');
                        }

                        await page.render({ canvasContext: context, viewport: viewport }).promise;
                        
                        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
                        pageDataUrls.push(dataUrl);
                    }
                    setImageDataUrls(pageDataUrls);

                } catch (err) {
                     console.error("Erro ao processar PDF:", err);
                     setError("Não foi possível processar o arquivo PDF. Tente um arquivo diferente ou uma imagem.");
                } finally {
                    setProcessingMessage(null);
                }
            };
            reader.readAsArrayBuffer(file);
        } catch (err) {
            console.error("Erro ao ler arquivo:", err);
            setError("Erro ao ler o arquivo selecionado.");
            setProcessingMessage(null);
        }
    } else { // é uma imagem
        const reader = new FileReader();
        reader.onloadend = () => {
            setImageDataUrls([reader.result as string]);
            setProcessingMessage(null);
        };
        reader.readAsDataURL(file);
    }
  }, []);

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageDataUrls || imageDataUrls.length === 0) {
      setError("Por favor, selecione um arquivo de imagem ou PDF primeiro.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const base64DataArray = imageDataUrls.map(url => url.split(',')[1]);
      const mimeType = 'image/jpeg';
      
      const result = await analyzeSignageProject(base64DataArray, mimeType);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError("Ocorreu um erro ao analisar a imagem. A IA pode não ter conseguido processar o projeto. Tente novamente com uma imagem mais clara ou um projeto menos complexo.");
    } finally {
      setIsLoading(false);
    }
  }, [imageDataUrls]);
  
  const resetState = () => {
    setImageFile(null);
    setImageDataUrls(null);
    setAnalysisResult(null);
    setIsLoading(false);
    setError(null);
    setProcessingMessage(null);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <TrafficCone className="h-8 w-8 text-orange-500" />
            <h1 className="text-xl md:text-2xl font-bold text-gray-800">Analisador de Projetos de Sinalização</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FileUp className="h-5 w-5 mr-2 text-indigo-600"/>1. Carregar Projeto</h2>
            
            {processingMessage ? (
              <Loader message={processingMessage} />
            ) : (
               <FileUpload onFileSelect={handleFileSelect} imageUrls={imageDataUrls} fileType={imageFile?.type} />
            )}
           
            {imageDataUrls && !processingMessage && (
              <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleAnalyzeClick}
                  disabled={isLoading}
                  className="w-full sm:w-auto flex-grow justify-center inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
                >
                  <PaintBucket className="h-5 w-5 mr-2" />
                  {isLoading ? 'Analisando...' : 'Analisar Projeto'}
                </button>
                 <button
                  onClick={resetState}
                  disabled={isLoading}
                  className="w-full sm:w-auto justify-center inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  Limpar
                </button>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 min-h-[300px]">
             <h2 className="text-lg font-semibold text-gray-700 mb-4">2. Resultados da Análise</h2>
            {isLoading && <Loader message="Analisando projeto completo... Isso pode levar alguns minutos." />}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            {!isLoading && !error && analysisResult && <ResultsDisplay result={analysisResult} />}
            {!isLoading && !error && !analysisResult && (
              <div className="text-center py-10 text-gray-500">
                <p>Os resultados quantificados aparecerão aqui após a análise.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center py-4 mt-8 text-sm text-gray-500">
        <p>Desenvolvido com React, Tailwind CSS e Gemini API.</p>
      </footer>
    </div>
  );
}
