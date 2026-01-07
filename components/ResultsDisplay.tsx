
import React from 'react';
import type { AnalysisResult } from '../types';
import { TrafficSign, PaintBucket, ListChecks } from './Icons';

interface ResultsDisplayProps {
  result: AnalysisResult;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  const { verticalSignage, horizontalSignage } = result;

  return (
    <div className="space-y-8 p-4 sm:p-6 bg-white border border-gray-300 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold text-center text-gray-800 border-b border-gray-200 pb-4 mb-6">
        Relatório de Quantitativos de Sinalização
      </h2>

      {/* Vertical Signage Section */}
      <div>
        <h3 className="text-lg font-semibold leading-6 text-gray-900 flex items-center mb-4">
          <TrafficSign className="h-6 w-6 mr-3 text-indigo-600" />
          Sinalização Vertical (Placas)
        </h3>
        {verticalSignage.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {verticalSignage.map((sign, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <p className="font-mono text-sm text-gray-500">{sign.code}</p>
                  <p className="font-semibold text-base text-gray-800 truncate" title={sign.description}>{sign.description}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Dimensões:</dt>
                      <dd className="font-medium text-gray-900">{sign.dimensions}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Área Unit.:</dt>
                      <dd className="font-medium text-gray-900">{sign.area.toFixed(2)} m²</dd>
                    </div>
                    <div className="flex justify-between items-center">
                      <dt className="text-gray-600">Quantidade:</dt>
                      <dd className="font-semibold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full text-xs">{sign.quantity} un.</dd>
                    </div>
                    <div className="flex justify-between mt-2 pt-2 border-t">
                      <dt className="text-gray-600 font-bold">Área Total:</dt>
                      <dd className="font-bold text-gray-900">{sign.total_area.toFixed(2)} m²</dd>
                    </div>
                  </dl>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-4 py-4 sm:px-6 text-sm text-gray-500 bg-gray-50 rounded-md">Nenhuma sinalização vertical encontrada.</p>
        )}
      </div>

      {/* Horizontal Signage Section */}
      <div>
        <h3 className="text-lg font-semibold leading-6 text-gray-900 flex items-center mb-4">
          <PaintBucket className="h-6 w-6 mr-3 text-indigo-600" />
          Sinalização Horizontal (Pintura)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Paint Area Card */}
            <div className="bg-gray-50 p-4 rounded-lg border">
                <h4 className="text-base font-medium text-gray-800 mb-3">Área de Pintura por Cor</h4>
                 <dl className="space-y-2">
                    {horizontalSignage.paintAreaByColor.length > 0 ? (
                        horizontalSignage.paintAreaByColor.map((paint, index) => (
                             <div key={index} className="flex items-center justify-between text-sm">
                                <dt className="text-gray-600">{paint.color}</dt>
                                <dd className="font-semibold text-gray-900 bg-white px-2 py-0.5 rounded border">{paint.area_sqm.toFixed(2)} m²</dd>
                            </div>
                        ))
                    ) : (
                         <p className="text-sm text-gray-500">Nenhuma área de pintura calculada.</p>
                    )}
                 </dl>
            </div>
            {/* Markings list Card */}
            <div className="bg-gray-50 p-4 rounded-lg border">
                <h4 className="text-base font-medium text-gray-800 mb-3 flex items-center">
                    <ListChecks className="h-5 w-5 mr-2" />
                    Tipos de Marcações
                </h4>
                 <ul role="list" className="space-y-1 list-disc list-inside">
                    {horizontalSignage.markings.length > 0 ? (
                        horizontalSignage.markings.map((marking, index) => (
                            <li key={index} className="text-sm text-gray-700">
                              <span className="font-semibold">{marking.type}:</span> <span className="text-gray-600">{marking.description}</span>
                            </li>
                        ))
                    ) : (
                        <li className="text-sm text-gray-500 list-none">Nenhuma marcação horizontal encontrada.</li>
                    )}
                 </ul>
            </div>
        </div>
      </div>
    </div>
  );
};
