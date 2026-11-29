import { useRef, useState } from "react";
import { readProfileImage } from "../services/profileUploads.js";

export default function ProjectImageUploadField({ value, onChange, disabled = false, language = "ar" }) {
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const en = language === "en";
  const labels = en
    ? { remove: "Remove image", invalid: "Choose a JPG, PNG, or WebP image.", tooLarge: "Image must be 8 MB or smaller.", failed: "Could not read this image. Try another one." }
    : { remove: "إزالة الصورة", invalid: "اختر صورة بصيغة JPG أو PNG أو WebP.", tooLarge: "يجب ألا يتجاوز حجم الصورة 8 ميجابايت.", failed: "تعذرت قراءة الصورة. جرّب صورة أخرى." };

  const handleChange = async (file) => {
    setError("");
    if (!file) return;
    try {
      onChange(await readProfileImage(file));
    } catch (reason) {
      const messages = {
        "invalid-image-type": labels.invalid,
        "image-too-large": labels.tooLarge,
        "image-output-too-large": labels.tooLarge,
      };
      setError(messages[reason.message] || labels.failed);
    }
  };

  const removeImage = () => {
    onChange("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return <div className="project-image-upload">
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label={en ? "Upload project image" : "رفع صورة المشروع"} onChange={(event) => handleChange(event.target.files?.[0])} disabled={disabled} />
    {value && <button type="button" className="remove-project-image" onClick={removeImage} disabled={disabled}>{labels.remove} ×</button>}
    {error && <small className="phone-validation-error" role="alert">{error}</small>}
  </div>;
}
