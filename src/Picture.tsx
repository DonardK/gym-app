/** Start and end position of an exercise (Blender renders in public/ex), flipping back and forth. */
export function Picture({ id, size }: { id: string; size?: number }) {
  const src = (tag: 'a' | 'b') => `${import.meta.env.BASE_URL}ex/${id}_${tag}.webp`;
  return (
    <span className="picture" style={size ? { width: size, height: size } : undefined}>
      <img src={src('a')} alt="" className="start" />
      <img src={src('b')} alt="" className="end" />
    </span>
  );
}
