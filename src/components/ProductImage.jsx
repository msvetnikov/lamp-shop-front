import { Lightbulb } from 'lucide-react';
import { useState } from 'react';

export default function ProductImage({ product, packaging = false, ...props }) {
  const [failed, setFailed] = useState(null);
  const src = packaging ? product.imageUrl : product.preview;
  if (!src || failed === src) return <Lightbulb size={48} aria-label="Фото недоступно" />;
  return (
    <img {...props} src={src} onError={() => setFailed(src)}
      alt={packaging ? 'Упаковка — ' + product.name : product.name} />
  );
}
