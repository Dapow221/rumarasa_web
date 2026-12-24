export type ShareOutcome = "shared" | "cancelled" | "tap-again" | "downloaded";

export async function fetchCardImage(token: string, filename: string): Promise<File> {
  const res = await fetch(`/kartu/${token}/image`);
  if (!res.ok) throw new Error("card image unavailable");
  return new File([await res.blob()], filename, { type: "image/png" });
}

/**
 * Opens the device's share sheet with the image, or downloads it where files
 * can't be shared. Browsers only allow sharing shortly after a tap, so a slow
 * image can use that up; "tap-again" asks the caller to retry with the same file.
 */
export async function shareOrDownload(file: File): Promise<ShareOutcome> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "AbortError") return "cancelled";
      if (name === "NotAllowedError") return "tap-again";
      throw err;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(url);
  return "downloaded";
}
