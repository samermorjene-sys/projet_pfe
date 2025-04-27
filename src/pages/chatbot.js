"use client"

import { useState, useEffect, useRef } from "react"
import { Mic, Send, StopCircle, TrashIcon, History, User, Bot, AlertCircle, Info } from "lucide-react"
import axios from "axios" // Importer Axios

export default function ChatInterface() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])
  const [audioError, setAudioError] = useState(null)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const messagesEndRef = useRef(null)

  // API Base URL
  const API_BASE_URL = "http://localhost:3000/api/chatbot"

  // Formats audio supportés
  const SUPPORTED_AUDIO_FORMATS = ["audio/wav", "audio/mp3", "audio/mpeg", "audio/ogg"]

  useEffect(() => {
    // Charger l'historique au démarrage
    fetchHistory()

    // Scroll to bottom quand les messages changent
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const fetchHistory = async () => {
    try {
      const token = sessionStorage.getItem("token")
      if (!token) return

      const response = await axios.get(`${API_BASE_URL}/history`, {
        headers: { Authorization: token },
      })

      setHistory(response.data)
    } catch (error) {
      console.error("Erreur lors de la récupération de l'historique:", error)
    }
  }

  const sendMessage = async (messageText) => {
    if (!messageText.trim()) return

    // Ajouter le message utilisateur
    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: "user",
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const token = sessionStorage.getItem("token")
      const headers = token ? { Authorization: token } : {}

      const response = await axios.post(`${API_BASE_URL}/message`, { message: messageText }, { headers })

      // Ajouter la réponse du bot
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: response.data.response || response.data.message || "Je n'ai pas pu traiter votre demande.",
          sender: "bot",
        },
      ])
    } catch (error) {
      console.error("Erreur d'envoi:", error)
      const errorMessage =
        error.response?.data?.error || "Une erreur est survenue lors de la communication avec le serveur."
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: errorMessage,
          sender: "bot",
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const getSupportedMimeType = () => {
    const commonTypes = [
      "audio/webm", // Chrome, Firefox
      "audio/mp4", // Safari
      "audio/mpeg", // MP3
      "audio/wav", // WAV
      "audio/ogg", // OGG
    ]

    for (const type of commonTypes) {
      if (MediaRecorder.isTypeSupported(type) && SUPPORTED_AUDIO_FORMATS.includes(type)) {
        console.log(`Type MIME supporté trouvé: ${type}`)
        return type
      }
    }

    if (MediaRecorder.isTypeSupported("audio/mpeg")) {
      return "audio/mpeg"
    }

    console.warn("Aucun type MIME commun supporté, utilisation du type par défaut")
    return ""
  }

  const getFileExtensionFromMimeType = (mimeType) => {
    console.log(`Conversion du type MIME: ${mimeType}`)

    const mimeMap = {
      "audio/wav": "wav",
      "audio/x-wav": "wav",
      "audio/mp3": "mp3",
      "audio/mpeg": "mp3",
      "audio/mp4": "mp4",
      "audio/ogg": "ogg",
      "audio/webm": "webm",
      "audio/flac": "flac",
    }

    const extension = mimeMap[mimeType] || "mp3"
    console.log(`Extension déterminée: ${extension}`)
    return extension
  }

  const startRecording = async () => {
    setAudioError(null)

    try {
      console.log("Démarrage de l'enregistrement audio...")
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioChunksRef.current = []

      const mimeType = getSupportedMimeType()
      console.log(`Type MIME sélectionné: ${mimeType}`)

      const options = {}
      if (mimeType) {
        options.mimeType = mimeType
      }

      const mediaRecorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = mediaRecorder

      console.log("Configuration du MediaRecorder:", {
        mimeType: mediaRecorder.mimeType,
        state: mediaRecorder.state,
      })

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          console.log(`Chunk audio reçu: ${event.data.size} bytes, type: ${event.data.type}`)
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        console.log("Enregistrement terminé")
        const chunks = audioChunksRef.current
        console.log(`Nombre de chunks: ${chunks.length}`)

        if (chunks.length === 0) {
          console.error("Aucune donnée audio enregistrée")
          setAudioError("Aucune donnée audio n'a été enregistrée. Veuillez réessayer.")
          return
        }

        const audioBlob = new Blob(chunks, { type: mediaRecorder.mimeType || "audio/mpeg" })
        console.log(`Blob audio créé: ${audioBlob.size} bytes, type: ${audioBlob.type}`)

        sendVoiceMessage(audioBlob)
      }

      mediaRecorder.onerror = (event) => {
        console.error("Erreur du MediaRecorder:", event.error)
        setAudioError(`Erreur d'enregistrement: ${event.error.name}`)
      }

      mediaRecorder.start(1000)
      setIsRecording(true)
    } catch (error) {
      console.error("Erreur d'accès au microphone:", error)
      setAudioError(`Impossible d'accéder au microphone: ${error.message}`)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      console.log("Arrêt de l'enregistrement...")

      try {
        mediaRecorderRef.current.stop()

        if (mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach((track) => {
            console.log(`Arrêt de la piste: ${track.kind}`)
            track.stop()
          })
        }
      } catch (error) {
        console.error("Erreur lors de l'arrêt de l'enregistrement:", error)
        setAudioError(`Erreur lors de l'arrêt de l'enregistrement: ${error.message}`)
      } finally {
        setIsRecording(false)
      }
    } else {
      console.warn("Tentative d'arrêt d'un enregistrement inexistant")
    }
  }

  const sendVoiceMessage = async (audioBlob) => {
    setIsLoading(true)

    try {
      const formData = new FormData()

      const fileExtension = getFileExtensionFromMimeType(audioBlob.type)
      const fileName = `message_${Date.now()}.${fileExtension}`

      formData.append("audio", audioBlob, fileName)

      const userId = sessionStorage.getItem("userId")
      if (userId) {
        formData.append("user_id", userId)
      }

      const token = sessionStorage.getItem("token")

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Message vocal envoyé...",
          sender: "user",
          isAudio: true,
        },
      ])

      const url = token ? `${API_BASE_URL}/voice` : `${API_BASE_URL}/voice-anonymous`
      const headers = token ? { Authorization: token } : {}

      console.log(`Envoi de l'audio à: ${url}`)
      console.log(`Type MIME du blob audio: ${audioBlob.type}`)
      console.log(`Taille du blob audio: ${audioBlob.size} bytes`)
      console.log(`Nom du fichier: ${fileName}`)

      const response = await axios.post(url, formData, {
        headers: {
          ...headers,
          // Pas besoin de définir Content-Type, Axios le gère automatiquement pour FormData
        },
      })

      console.log("Données de réponse:", response.data)

      setMessages((prev) => {
        const updated = [...prev]
        const lastIndex = updated.length - 1
        if (updated[lastIndex].isAudio) {
          updated[lastIndex] = {
            ...updated[lastIndex],
            text: response.data.transcription || "Audio envoyé",
          }
        }
        return updated
      })

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: response.data.response || "Je n'ai pas pu traiter votre audio.",
          sender: "bot",
        },
      ])
    } catch (error) {
      console.error("Erreur d'envoi audio:", error)

      console.error("Détails de l'erreur:", {
        message: error.message,
        name: error.name,
        response: error.response?.data,
      })

      let displayMessage = "Une erreur est survenue lors de l'envoi de l'audio."
      const errorMessage = error.response?.data?.error || error.message

      if (
        errorMessage.includes("Format non supporté") ||
        errorMessage.includes("Format audio") ||
        errorMessage.includes("Format non accepté")
      ) {
        displayMessage = "Format audio non accepté. Formats supportés: wav, mp3, ogg"
        setAudioError(displayMessage)
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: displayMessage,
          sender: "bot",
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([])
    setAudioError(null)
  }

  const loadChatFromHistory = (historyItem) => {
    if (historyItem && historyItem.messages && Array.isArray(historyItem.messages)) {
      setMessages(
        historyItem.messages.map((msg, index) => ({
          id: Date.now() + index,
          text: msg.content || "",
          sender: msg.sender || "user",
        })),
      )
      setShowHistory(false)
    }
  }

  return (
    <div className="flex h-screen bg-blue-50">
      {/* Le reste du JSX reste inchangé */}
      <div
        className={`${showHistory ? "w-64" : "w-0"} transition-all duration-300 bg-blue-800 text-white overflow-hidden`}
      >
        <div className="p-4">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <History className="mr-2" size={20} />
            Historique
          </h2>
          <div className="space-y-2">
            {history.length > 0 ? (
              history.map((item) => (
                <div
                  key={item._id}
                  className="p-2 bg-blue-700 rounded-lg cursor-pointer hover:bg-blue-600"
                  onClick={() => loadChatFromHistory(item)}
                >
                  <p className="text-sm truncate">
                    {item.messages && item.messages.length > 0
                      ? item.messages[0]?.content || "Conversation"
                      : "Conversation"}
                  </p>
                  <p className="text-xs text-blue-300">{new Date(item.timestamp).toLocaleDateString()}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-blue-300">Aucun historique disponible</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <header className="bg-blue-800 text-white p-4 flex justify-between items-center shadow-md">
          <h1 className="text-xl font-bold flex items-center">
            <Bot className="mr-2" size={24} />
            Assistant IA
          </h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 rounded-full hover:bg-blue-700"
              title="Historique des conversations"
            >
              <History size={20} />
            </button>
            <button onClick={clearChat} className="p-2 rounded-full hover:bg-blue-700" title="Effacer la conversation">
              <TrashIcon size={20} />
            </button>
          </div>
        </header>

        {audioError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 flex items-start">
            <AlertCircle className="flex-shrink-0 mr-2" size={20} />
            <div>
              <p className="font-bold">Erreur format audio</p>
              <p>{audioError}</p>
            </div>
            <button onClick={() => setAudioError(null)} className="ml-auto text-red-500 hover:text-red-700">
              ✕
            </button>
          </div>
        )}

        <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 flex items-center">
          <Info className="flex-shrink-0 mr-2" size={20} />
          <p>Formats audio supportés: WAV, MP3, OGG</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-blue-50">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-blue-800 opacity-60">
              <div className="text-center">
                <Bot size={64} className="mx-auto mb-4" />
                <p className="text-lg">Comment puis-je vous aider aujourd'hui ?</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`mb-4 flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`
                  max-w-3/4 p-3 rounded-lg
                  ${
                    message.sender === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white text-blue-900 shadow-md rounded-bl-none"
                  }
                  ${message.isError ? "bg-red-500 text-white" : ""}
                `}
                >
                  {message.sender === "user" && (
                    <div className="flex items-center mb-1 text-blue-200 text-sm">
                      <User size={14} className="mr-1" />
                      Vous {message.isAudio && "(audio)"}
                    </div>
                  )}
                  {message.sender === "bot" && (
                    <div className="flex items-center mb-1 text-blue-400 text-sm">
                      <Bot size={14} className="mr-1" />
                      Assistant
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />

          {isLoading && (
            <div className="flex justify-center items-center my-4">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        <div className="bg-white p-4 border-t border-blue-200 shadow-inner">
          <div className="flex items-center space-x-2">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-3 rounded-full ${
                isRecording ? "bg-red-500 hover:bg-red-600" : "bg-blue-600 hover:bg-blue-700"
              } text-white transition-colors relative`}
              disabled={isLoading}
              title={isRecording ? "Arrêter l'enregistrement" : "Enregistrer un message vocal"}
            >
              {isRecording ? <StopCircle size={20} /> : <Mic size={20} />}
              {isRecording && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && sendMessage(input)}
              placeholder="Écrivez votre message..."
              className="flex-1 p-3 border border-blue-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRecording || isLoading}
            />

            <button
              onClick={() => sendMessage(input)}
              className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
              disabled={!input.trim() || isLoading || isRecording}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
