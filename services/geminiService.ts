
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const prompt = `
Você é um engenheiro de tráfego sênior, especialista em projetos de sinalização viária e profundo conhecedor das normas técnicas do CONTRAN (Conselho Nacional de Trânsito) do Brasil. Sua tarefa é analisar um projeto completo de sinalização viária, fornecido em múltiplas páginas, e consolidar um quantitativo detalhado de todos os elementos de sinalização.

**Instruções:**
1.  **Análise Completa:** Você receberá uma série de imagens, cada uma representando uma página do projeto. Analise TODAS as páginas para obter uma visão completa e precisa.
2.  **Consolidação Total:** Some as quantidades de todos os elementos de sinalização de todas as páginas para gerar um único resultado final consolidado. NÃO forneça resultados parciais por página.
3.  **Sinalização Vertical Detalhada:** Para cada tipo de placa, extraia as seguintes informações:
    *   **Código:** O código oficial da placa (ex: 'R-1', 'A-32b', 'MP-2').
    *   **Descrição:** O nome ou descrição da placa (ex: 'Dê a Preferência', 'Velocidade Máxima Permitida').
    *   **Dimensões:** As dimensões de uma unidade da placa (ex: 'Ø 1,00 m', '0,80 x 0,86 m').
    *   **Área Unitária:** A área de uma única placa em metros quadrados (m²).
    *   **Quantidade:** A contagem total de placas daquele tipo em todo o projeto.
    *   **Área Total:** A área total para aquele tipo de placa (Área Unitária * Quantidade).
4.  **Sinalização Horizontal:** Identifique todas as marcações no pavimento. Ao estimar a área de pintura em metros quadrados (m²) para cada cor (Branco, Amarelo, etc.), considere as dimensões padrão para faixas, setas, zebrados e legendas, conforme as normas técnicas do CONTRAN.
5.  **Formato de Saída:** Responda ESTRITAMENTE no formato JSON, seguindo o schema fornecido. Não adicione nenhum texto, explicação, ou formatação como '\`\`\`json' fora do objeto JSON. Sua resposta deve ser um JSON válido e completo.
`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        verticalSignage: {
            type: Type.ARRAY,
            description: "Lista consolidada e detalhada de toda a sinalização vertical (placas) no projeto.",
            items: {
                type: Type.OBJECT,
                properties: {
                    code: {
                        type: Type.STRING,
                        description: "Código oficial da placa (ex: 'R-1', 'A-32b').",
                    },
                    description: {
                        type: Type.STRING,
                        description: "Descrição da placa (ex: 'Dê a Preferência')."
                    },
                    dimensions: {
                        type: Type.STRING,
                        description: "Dimensões de uma unidade da placa (ex: 'Ø 1,00 m', '3,00 x 1,20 m').",
                    },
                    area: {
                        type: Type.NUMBER,
                        description: "Área de uma única placa em metros quadrados (m²).",
                    },
                    quantity: {
                        type: Type.INTEGER,
                        description: "Número total de placas deste tipo encontradas em todo o projeto.",
                    },
                    total_area: {
                        type: Type.NUMBER,
                        description: "Área total para este tipo de placa (área * quantidade), em m².",
                    },
                },
                required: ["code", "description", "dimensions", "area", "quantity", "total_area"],
            },
        },
        horizontalSignage: {
            type: Type.OBJECT,
            description: "Detalhes consolidados sobre a sinalização horizontal (pintura no pavimento) em todo o projeto.",
            properties: {
                paintAreaByColor: {
                    type: Type.ARRAY,
                    description: "Estimativa da área total de pintura (em m²) por cor, somando todas as páginas.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            color: {
                                type: Type.STRING,
                                description: "Cor da tinta (ex: 'Branco', 'Amarelo', 'Vermelho').",
                            },
                            area_sqm: {
                                type: Type.NUMBER,
                                description: "Área total estimada para esta cor em metros quadrados.",
                            },
                        },
                         required: ["color", "area_sqm"],
                    },
                },
                markings: {
                    type: Type.ARRAY,
                    description: "Lista descritiva de todos os tipos de marcações horizontais identificadas no projeto.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                           type: {
                                type: Type.STRING,
                                description: "Tipo da marcação (ex: 'Linha de Bordo', 'Faixa de Pedestres', 'Seta Direcional').",
                            },
                            description: {
                                type: Type.STRING,
                                description: "Breve descrição ou detalhe da marcação.",
                            },
                        },
                        required: ["type", "description"]
                    },
                },
            },
             required: ["paintAreaByColor", "markings"],
        },
    },
    required: ["verticalSignage", "horizontalSignage"],
};


export const analyzeSignageProject = async (base64ImagesData: string[], mimeType: string): Promise<AnalysisResult> => {
    try {
        const textPart = {
            text: prompt,
        };

        const imageParts = base64ImagesData.map(data => ({
            inlineData: {
                data: data,
                mimeType: mimeType,
            },
        }));

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [textPart, ...imageParts] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedResult = JSON.parse(jsonText);
        
        // Basic validation to ensure the structure matches our type
        if (!parsedResult.verticalSignage || !parsedResult.horizontalSignage) {
            throw new Error("Resposta da IA está com formato inválido.");
        }

        return parsedResult as AnalysisResult;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Falha ao comunicar com a API do Gemini.");
    }
};
