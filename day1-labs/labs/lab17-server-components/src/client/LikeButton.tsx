import { useState } from 'react';

/** A client component ("use client" in Next.js): it has state, so it must run in the browser. */
export function LikeButton({ productId }: { productId: string }) {
  const [likes, setLikes] = useState(0);
  return (
    <button type="button" className="btn" onClick={() => setLikes((n) => n + 1)} aria-label={`Like ${productId}`}>
      Likes: {likes}
    </button>
  );
}
