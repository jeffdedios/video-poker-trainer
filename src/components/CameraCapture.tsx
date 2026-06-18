import { useRef, useState, useCallback, useEffect } from 'react'
import type { Card } from '../engine/types'
import { identifyCardsFromImage } from '../engine/cardVision'

interface Props {
  onCardsDetected: (cards: Card[]) => void
  onClose: () => void
}

type CameraState = 'idle' | 'live' | 'captured' | 'analyzing' | 'error'

export default function CameraCapture({ onCardsDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [cameraState, setCameraState] = useState<CameraState>('idle')
  const [error, setError] = useState<string | null>(null)

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      setCameraState('live')
      // srcObject set via useEffect once video element is visible
    } catch {
      setError('Camera access denied. Please allow camera access and try again.')
      setCameraState('error')
    }
  }, [])

  // Attach stream once video element is in the DOM
  useEffect(() => {
    if (cameraState === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraState])

  const capture = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    canvas.getContext('2d')!.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    setCapturedImage(dataUrl)
    setCameraState('captured')
    stopCamera()
  }, [stopCamera])

  const retake = useCallback(() => {
    setCapturedImage(null)
    setError(null)
    setCameraState('idle')
  }, [])

  const runAnalysis = useCallback(async (dataUrl: string) => {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!apiKey) {
      setError('API key not found.')
      setCameraState('error')
      return
    }
    try {
      const cards = await identifyCardsFromImage(dataUrl, apiKey)
      stopCamera()
      onCardsDetected(cards)
    } catch (err: any) {
      setError(err.message ?? 'Could not identify cards. Try a clearer photo.')
      setCameraState('error')
    }
  }, [onCardsDetected, stopCamera])

  const analyze = useCallback(async () => {
    if (!capturedImage) return
    setCameraState('analyzing')
    await runAnalysis(capturedImage)
  }, [capturedImage, runAnalysis])

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black">
        <button onClick={handleClose} className="text-white text-sm">✕ Cancel</button>
        <span className="text-white font-bold text-sm">Photo Card Scan</span>
        <div className="w-12" />
      </div>

      {/* Main area */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">

        {/* Video — always in DOM so srcObject can be set; hidden when not live */}
        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover ${cameraState === 'live' ? 'block' : 'hidden'}`}
          playsInline
          autoPlay
          muted
        />

        {/* Viewfinder overlay */}
        {cameraState === 'live' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="border-2 border-yellow-400 rounded-xl w-4/5 h-40 opacity-70" />
          </div>
        )}

        {/* Idle — entry screen */}
        {cameraState === 'idle' && (
          <div className="flex flex-col items-center gap-4 px-6 text-center z-10">
            <div className="text-6xl">📷</div>
            <div className="text-white font-bold">Scan Your Hand</div>
            <div className="text-gray-400 text-sm">
              Point your camera at the 5 cards spread face-up on a flat surface
            </div>
            <button
              onClick={startCamera}
              className="px-6 py-3 bg-yellow-400 text-black font-bold rounded-xl active:scale-95"
            >
              Open Camera
            </button>
            <div className="text-gray-600 text-xs">or</div>
            <label className="px-6 py-3 bg-gray-700 text-white font-bold rounded-xl cursor-pointer">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async e => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = async ev => {
                    const dataUrl = ev.target?.result as string
                    setCapturedImage(dataUrl)
                    setCameraState('analyzing')
                    await runAnalysis(dataUrl)
                  }
                  reader.readAsDataURL(file)
                }}
              />
            </label>
          </div>
        )}

        {/* Captured image preview */}
        {cameraState === 'captured' && capturedImage && (
          <img src={capturedImage} className="w-full h-full object-cover" alt="Captured hand" />
        )}

        {/* Analyzing */}
        {cameraState === 'analyzing' && (
          <div className="flex flex-col items-center gap-3 text-center px-6 z-10">
            <div className="text-4xl animate-pulse">🔍</div>
            <div className="text-white font-bold">Analyzing cards...</div>
            <div className="text-gray-400 text-sm">Claude is reading your hand</div>
          </div>
        )}

        {/* Error */}
        {cameraState === 'error' && (
          <div className="flex flex-col items-center gap-4 px-6 text-center z-10">
            <div className="text-4xl">⚠️</div>
            <div className="text-red-400 font-bold">Detection failed</div>
            <div className="text-gray-300 text-sm">{error}</div>
            <button
              onClick={retake}
              className="px-6 py-3 bg-yellow-400 text-black font-bold rounded-xl"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {/* Canvas (hidden, used for capture) */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Bottom controls */}
      <div className="px-6 py-6 bg-black flex justify-center gap-4 min-h-[100px] items-center">
        {cameraState === 'live' && (
          <button
            onClick={capture}
            className="w-20 h-20 rounded-full bg-white border-4 border-yellow-400 active:scale-95 transition-transform"
          />
        )}
        {cameraState === 'captured' && (
          <>
            <button onClick={retake} className="flex-1 py-3 bg-gray-700 text-white font-bold rounded-xl active:scale-95">
              Retake
            </button>
            <button onClick={analyze} className="flex-1 py-3 bg-yellow-400 text-black font-bold rounded-xl active:scale-95">
              Analyze
            </button>
          </>
        )}
      </div>
    </div>
  )
}
