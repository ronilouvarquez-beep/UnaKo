const announcementSound = "/sounds/Announcement%20sound%20effect%20-%20Sound%20Effects.mp3"

export function announceNumber(number: string, transaction: string, windowName?: string) {
  if (typeof window === "undefined") return

  const spokenNumber = number.replace(/-/g, " ")
  const spokenWindow = windowName ? ` at ${windowName}` : ""
  const spokenTransaction = transaction.trim() ? ` for ${transaction}` : ""

  const speakNumber = () => {
    if (!window.speechSynthesis) return
    const announcement = new SpeechSynthesisUtterance(
      `Now serving ${spokenNumber}${spokenWindow}${spokenTransaction}`
    )
    const femaleVoice = window.speechSynthesis.getVoices().find((voice) =>
      /female|samantha|karen|victoria|zira|hazel|susan/i.test(voice.name)
    )
    if (femaleVoice) announcement.voice = femaleVoice
    announcement.rate = 0.9
    announcement.pitch = 1
    window.speechSynthesis.speak(announcement)
  }

  window.speechSynthesis?.cancel()
  const sound = new Audio(announcementSound)
  sound.addEventListener("ended", speakNumber, { once: true })
  sound.addEventListener("error", speakNumber, { once: true })
  void sound.play().catch(speakNumber)
}
