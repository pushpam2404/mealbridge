import clsx from 'clsx';
import fullAvif from '../../assets/art/crate.avif';
import fullWebp from '../../assets/art/crate.webp';
import emptyAvif from '../../assets/art/empty-crate.avif';
import emptyWebp from '../../assets/art/empty-crate.webp';

/** A bread crate of surplus food, or the same crate once it has all been handed out. */
export function Crate({ empty = false, className }) {
  return (
    <picture>
      <source type="image/avif" srcSet={empty ? emptyAvif : fullAvif} />
      <img
        src={empty ? emptyWebp : fullWebp}
        alt={empty ? '' : 'A red crate packed with bananas, croissants and bread rolls'}
        width={empty ? 560 : 1120}
        height={empty ? 337 : 711}
        loading="lazy"
        decoding="async"
        className={clsx('h-auto max-w-full', className)}
      />
    </picture>
  );
}
