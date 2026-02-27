from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai

API_KEY = "AIzaSyCLWsjtBiMa27mcNd-mFyGAWfxzptZKTB4" 

if not API_KEY or API_KEY == "sua chave":
    raise RuntimeError(
        "A chave da API não foi encontrada ou não foi substituída. "
        "Substitua 'SUA_CHAVE_AQUI' pela sua chave real."
    )

try:
    genai.configure(api_key=API_KEY)
    model = genai.GenerativeModel("gemini-2.5-flash")
except Exception as e:
    print(f"[ERRO] Falha ao configurar a API do Gemini: {e}")
    raise RuntimeError("Falha ao configurar o modelo de IA. Verifique a chave da API.")

app = Flask(__name__)
CORS(app)

@app.route("/chat", methods=["POST"])
def chat():
    """
    Endpoint para processar as mensagens do chat.
    Recebe uma mensagem do usuário e retorna uma resposta gerada pela IA.
    """
    try:
        data = request.get_json(silent=True) or request.form.to_dict()
        
        user_message = (data.get("message") or "").strip()
        if not user_message:
            return jsonify({"error": "O campo 'message' é obrigatório."}), 400

        prompt = f"""
Você é a Aurora, uma assistente virtual especializada em apoio emocional e prevenção ao suicídio. 
Responda de forma empática, acolhedora e com cuidado. 
Máximo 120 palavras.
Use linguagem compassiva e ofereça recursos de ajuda quando apropriado.

Contexto do usuário: "{user_message}"
"""

        response = model.generate_content(prompt)
        reply = (getattr(response, "text", "") or "").strip()

        if not reply:
            print("[AVISO] Resposta vazia do modelo. Response:", response)
            return jsonify({"reply": "Não consegui gerar uma resposta agora. Tente novamente."}), 502

        return jsonify({"reply": reply})

    except Exception as e:
        print(f"[ERRO] na rota /chat: {e}")
        return jsonify({"reply": "Desculpe, não consegui processar sua pergunta agora. Tente novamente."}), 500

if __name__ == "__main__":
    # Executa a aplicação Flask
    app.run(host="0.0.0.0", port=5000, debug=True)