import { Injectable } from '@nestjs/common';
import { AxiosAdapter } from 'src/common/adapters/axios.adapter';
import { OllamaResponse } from './interfaces/ollama-response.interface';

@Injectable()
export class OllamaService {

  constructor(
    private readonly http: AxiosAdapter,
  ){}
  

  async queyServer() {

    const url = 'http://192.168.1.103:11434/v1/chat/completions';
    const body = {
      model: "gpt-oss:latest",
        messages: [
            {
                role: "system",
                content: "Eres un asistente útil y conciso."
            },
            {
                role: "user",
                //content: "Hola Como estas, estoy probando desde node con el api, solo responde!"
                content: "me puedes ayudar hacer musica lofi?? necesito que me generes el archivo mid con python, dame un script que yo lo ejecuto en mi pc"
            }
        ],
        stream: false
    };  


    const response = await this.http.post<OllamaResponse>(url, body, {
      headers: { 'Content-Type': 'application/json' },
    });

    //console.log(data);

    const message = response?.choices?.[0]?.message.content ?? '(sin contenido)';
    
    console.log("🚀 ~ OllamaService ~ queyServer ~ message:", message)

    return ``;
  }

 
}
