import { useCallback, useEffect, useRef, useState } from 'react';

const MIC_ERROR =
  'Không truy cập được micro. Hãy cho phép quyền micro trong trình duyệt (chỉ hoạt động trên localhost hoặc HTTPS).';

function pickMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  if (MediaRecorder.isTypeSupported('audio/webm')) return 'audio/webm';
  if (MediaRecorder.isTypeSupported('audio/mp4')) return 'audio/mp4';
  return '';
}

/**
 * Ghi am tu micro roi tra ve Blob khi dung.
 * @param onComplete duoc goi voi (blob, filename) sau khi ghi am ket thuc.
 */
export function useVoiceRecorder(onComplete: (blob: Blob, filename: string) => void) {
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const start = useCallback(async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMimeType();
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];

      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = rec.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        const ext = type.includes('mp4') ? 'mp4' : 'webm';
        onCompleteRef.current(blob, `voice.${ext}`);
      };

      rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch {
      setMicError(MIC_ERROR);
      setIsRecording(false);
    }
  }, []);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setIsRecording(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRecording) stop();
    else void start();
  }, [isRecording, start, stop]);

  // Don dep neu component unmount giua luc dang ghi
  useEffect(
    () => () => {
      recorderRef.current?.stop();
      recorderRef.current = null;
    },
    []
  );

  return { isRecording, micError, start, stop, toggle };
}
