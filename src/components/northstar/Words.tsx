import { Fragment, type CSSProperties } from 'react';

/** A headline split into words, so each one can light up in turn (see .ns-word in north-star.css). */
const Words = ({ children }: { children: string }) => (
  <>
    {children.split(' ').map((word, i) => (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className="ns-word" style={{ '--i': i } as CSSProperties}>
          {word}
        </span>
      </Fragment>
    ))}
  </>
);

export default Words;
