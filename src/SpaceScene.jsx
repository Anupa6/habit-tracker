// Today's progress: the ship flies from home to the alien planet.
export default function SpaceScene({ done, total }) {
  const progress = total ? done / total : 0;
  const arrived = total > 0 && done === total;

  return (
    <section className="scene">
      <div className="sky" aria-hidden="true">
        <div className="home" />
        <div className="planet">
          <span className="alien">{arrived ? "👽" : ""}</span>
        </div>
        <div className="track">
          <span className="ship" style={{ left: `${progress * 100}%` }}>🚀</span>
        </div>
      </div>
      <progress value={done} max={total || 1} aria-label="Habits done today" />
      <p>
        {arrived
          ? "Landed! Every habit done today."
          : `${done} of ${total} done today`}
      </p>
    </section>
  );
}
