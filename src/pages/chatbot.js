import { useState, useEffect, useRef } from "react"
import { Mic, Send, StopCircle, History, User, Bot, AlertCircle, ArrowLeft, ChevronRight, Trash2 } from "lucide-react"
import axios from "axios"
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 

export default function ChatInterface() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])
  const [audioError, setAudioError] = useState(null)
  const [isHistoryLoading, setIsHistoryLoading] = useState(false)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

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
      if (!token) {
        console.log("Pas de token trouvé, impossible de récupérer l'historique")
        return
      }

      setIsHistoryLoading(true)
      console.log("Récupération de l'historique des conversations...")

      const response = await axios.get(`${API_BASE_URL}/history`, {
        headers: { Authorization: `${token}` },
      })

      console.log("Historique récupéré:", response.data)
      
      // Vérifier que response.data est un tableau et le traiter en conséquence
      if (Array.isArray(response.data)) {
        setHistory(response.data)
      } else if (typeof response.data === 'object') {
        // Si c'est un objet avec une propriété comme 'conversations' ou 'history'
        const historyArray = response.data.conversations || response.data.history || []
        setHistory(Array.isArray(historyArray) ? historyArray : [])
      } else {
        console.error("Format de réponse d'historique inattendu:", response.data)
        setHistory([])
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'historique:", error)
    } finally {
      setIsHistoryLoading(false)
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
      const headers = token ? { Authorization: `${token}` } : {}

      const response = await axios.post(`${API_BASE_URL}/message`, { message: messageText }, { headers })

      // Ajouter la réponse du bot
      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response || response.data.message || response.data.bot || "Je n'ai pas pu traiter votre demande.",
        sender: "bot",
      }

      setMessages((prev) => [...prev, botMessage])
      
      // Rafraîchir l'historique après l'envoi d'un message
      if (token) {
        setTimeout(fetchHistory, 500) // Attendre un peu pour que le backend enregistre la conversation
      }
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
      // Mettre le focus sur le champ d'entrée après l'envoi
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }
  }

  const getSupportedMimeType = () => {
    const commonTypes = [
      "audio/webm",
      "audio/mp4",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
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
      const headers = token ? { Authorization: `${token}` } : {}

      console.log(`Envoi de l'audio à: ${url}`)
      console.log(`Type MIME du blob audio: ${audioBlob.type}`)
      console.log(`Taille du blob audio: ${audioBlob.size} bytes`)
      console.log(`Nom du fichier: ${fileName}`)

      const response = await axios.post(url, formData, {
        headers: {
          ...headers,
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

      // Rafraîchir l'historique après l'envoi d'un message vocal
      if (token) {
        setTimeout(fetchHistory, 500)
      }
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
    console.log("Loading chat from history item:", historyItem);
    
    // Vérifier le format des données d'historique et adapter en fonction
    if (historyItem) {
      let messagesArray = [];
      
      // Gérer plusieurs formats possibles de messages
      if (Array.isArray(historyItem.messages)) {
        messagesArray = historyItem.messages.map((msg, index) => ({
          id: Date.now() + index,
          text: msg.content || msg.text || msg.message || "",
          sender: msg.role || msg.sender || "user",
        }));
      } else if (historyItem.bot && historyItem.user) {
        // Format alternatif avec bot/user
        messagesArray = [
          {
            id: Date.now(),
            text: historyItem.user,
            sender: "user"
          },
          {
            id: Date.now() + 1,
            text: historyItem.bot,
            sender: "bot"
          }
        ];
      }
      
      if (messagesArray.length > 0) {
        setMessages(messagesArray);
        setShowHistory(false);
      } else {
        console.error("Format d'historique non reconnu:", historyItem);
      }
    } else {
      console.error("Élément d'historique invalide:", historyItem);
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const toggleHistory = () => {
    if (!showHistory) {
      fetchHistory() // Rafraîchir l'historique quand on l'ouvre
    }
    setShowHistory(!showHistory)
  }

  // Formater la date pour un affichage plus lisible
  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    
    try {
      const date = new Date(dateString)
      const now = new Date()
      
      // Si la date est aujourd'hui, n'afficher que l'heure
      if (date.toDateString() === now.toDateString()) {
        return `Aujourd'hui, ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`
      }
      
      // Si la date est hier
      const yesterday = new Date(now)
      yesterday.setDate(now.getDate() - 1)
      if (date.toDateString() === yesterday.toDateString()) {
        return `Hier, ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`
      }
      
      // Sinon afficher la date complète
      return `${date.toLocaleDateString()}, ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`
    } catch (error) {
      console.error("Erreur de formatage de date:", error);
      return "Date invalide";
    }
  }
  
  // Extraire le premier message ou une description de la conversation
  const getConversationPreview = (item) => {
    if (!item) return "Conversation";
    
    // Parcourir différentes structures de données possibles
    if (item.messages && Array.isArray(item.messages) && item.messages.length > 0) {
      return item.messages[0]?.content || item.messages[0]?.text || "Conversation";
    } else if (item.user) {
      return item.user || "Conversation";
    } else if (item.bot) {
      return "Réponse: " + (item.bot.substring(0, 20) + "...") || "Conversation";
    } else if (item.timestamp || item.createdAt) {
      return `Conversation du ${formatDate(item.timestamp || item.createdAt)}`;
    }
    
    return "Conversation";
  }

  return (
    <div
      className="flex h-screen bg-gray-50 text-gray-800 font-sans"
      style={{ marginTop: '90px', marginLeft: '250px' }}
    >
      <Navbaracc />
      <Sidebarsite />
      <div
        className={`${
          showHistory ? "w-80" : "w-0"
        } transition-all duration-300 bg-blue-700 text-white overflow-hidden flex flex-col shadow-lg`}
      >
        <div className="p-4 flex items-center justify-between bg-blue-800">
          <h2 className="text-xl font-semibold flex items-center">
            <History className="mr-2" size={20} />
            Historique
          </h2>
          <button
            onClick={() => setShowHistory(false)}
            className="p-1 rounded-full hover:bg-blue-600 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
        </div>
        
        <div className="p-4 flex-1 overflow-auto">
          {isHistoryLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-200 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-200 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-blue-200 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          ) : history.length > 0 ? (
            <div className="space-y-2">
              {history.map((item, index) => (
                <div
                  key={item._id || item.id || index}
                  className="p-3 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-500 transition-colors flex items-center group"
                  onClick={() => loadChatFromHistory(item)}
                >
                  <div className="flex-1">
                    <p className="font-medium truncate">
                      {getConversationPreview(item)}
                    </p>
                    <p className="text-xs text-blue-200 mt-1">
                      {formatDate(item.timestamp || item.createdAt)}
                    </p>
                  </div>
                  <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="bg-blue-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <History size={20} />
              </div>
              <p className="text-blue-100">Aucun historique disponible</p>
              <p className="text-xs text-blue-300 mt-2">
                Vos conversations apparaîtront ici
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
          <div className="flex items-center">
            {!showHistory && (
              <button
                onClick={toggleHistory}
                className="mr-4 p-2 rounded-full text-blue-700 hover:bg-blue-50 transition-colors"
                title="Afficher l'historique"
              >
                <History size={20} />
              </button>
            )}
            <h1 className="text-xl font-semibold flex items-center text-blue-800">
              <Bot className="mr-2 text-blue-600" size={24} />
              <span> ServerX </span>
            </h1>
          </div>
          
          {/* Added Clear Chat button to use the clearChat function */}
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors flex items-center"
              title="Effacer la conversation"
            >
              <Trash2 size={18} className="mr-1" />
              <span className="text-sm">Effacer</span>
            </button>
          )}
        </header>

        {/* Notification Bar */}
        {audioError && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 flex items-start">
            <AlertCircle className="flex-shrink-0 mr-2 mt-0.5" size={18} />
            <div className="flex-1">
              <p className="font-medium">Erreur format audio</p>
              <p className="text-sm mt-1">{audioError}</p>
            </div>
            <button 
              onClick={() => setAudioError(null)} 
              className="p-1 rounded-full hover:bg-red-100 text-red-500"
            >
              ✕
            </button>
          </div>
        )}

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md mx-auto">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Bot size={32} className="text-blue-600" />
                </div>
                <h2 className="text-2xl font-medium text-gray-700 mb-2">
                  Comment puis-je vous aider aujourd'hui ?
                </h2>
                <p className="text-gray-500">
                Veuillez me poser une question concernant l'anomalie détectée dans la salle serveur.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`
                      relative rounded-2xl px-4 py-3 shadow-sm max-w-xl
                      ${
                        message.sender === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }
                      ${message.isError ? "bg-red-100 text-red-800 border border-red-200" : ""}
                    `}
                  >
                    <div className={`flex items-center mb-2 text-xs font-medium
                      ${message.sender === "user" ? "text-blue-200" : "text-blue-600"}`
                    }>
                      {message.sender === "user" ? (
                        <>
                          <User size={14} className="mr-1" />
                          <span>Vous {message.isAudio && "(audio)"}</span>
                        </>
                      ) : (
                        <>
                          <Bot size={14} className="mr-1" />
                          <span>Assistant</span>
                        </>
                      )}
                    </div>
                    <div className="whitespace-pre-wrap text-sm">{message.text}</div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />

              {isLoading && (
                <div className="flex justify-center items-center my-8">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 bg-gray-100 rounded-full pl-3 pr-2 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white focus-within:shadow-sm">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-2 rounded-full ${
                  isRecording ? "bg-red-500 hover:bg-red-600" : "bg-blue-600 hover:bg-blue-700"
                } text-white transition-colors relative`}
                disabled={isLoading}
                title={isRecording ? "Arrêter l'enregistrement" : "Enregistrer un message vocal"}
              >
                {isRecording ? <StopCircle size={18} /> : <Mic size={18} />}
                {isRecording && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                )}
              </button>

              <textarea
                ref={inputRef}
                rows="1"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Écrivez votre message..."
                className="flex-1 bg-transparent border-none focus:outline-none text-gray-800 resize-none py-2 max-h-32 overflow-y-auto"
                disabled={isRecording || isLoading}
                style={{ maxHeight: "150px" }}
              />

              <button
                onClick={() => sendMessage(input)}
                className={`p-2 rounded-full transition-colors ${
                  input.trim() ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
                disabled={!input.trim() || isLoading || isRecording}
              >
                <Send size={18} />
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-2 text-center">
              {isRecording ? (
                <span className="text-red-500 font-medium animate-pulse">● Enregistrement en cours...</span>
              ) : (
                <span>Appuyez sur Entrée pour envoyer, Maj+Entrée pour sauter une ligne</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}