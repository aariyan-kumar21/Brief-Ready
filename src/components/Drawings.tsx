/** Line drawings for the dashboard boxes. They only decorate, so screen readers skip them. */
const Drawing = ({ children }: { children: React.ReactNode }) => (
  <svg className="drawing" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** A client with something to say. */
export const Person = () => (
  <Drawing>
    <path className="fill" d="M12 114c1-22 14-34 36-34s35 12 36 34" />
    <path className="fill" d="M41 68v13c0 5 14 5 14 0V68" />
    <path className="fill" d="M29 48c0 15 8 25 19 25s19-10 19-25c0-13-7-21-19-21s-19 8-19 21z" />
    <path className="ink" d="M28 50c-4-20 6-30 21-30 14 0 22 11 19 30-3-4-4-8-5-12-10 3-22 2-29-2-2 5-3 10-6 14z" />
    <path d="M41 50v2M55 50v2M42 61c4 4 8 4 12 0M37 82l11 12 11-12" />
    <path className="fill" d="M76 10h30c4 0 7 3 7 7v16c0 4-3 7-7 7H91l-10 9v-9h-5c-4 0-7-3-7-7V17c0-4 3-7 7-7z" />
    <path d="M79 21h24M79 29h15" />
  </Drawing>
);

/** Somebody with a hand on their chin and questions around them. */
export const Curious = () => (
  <Drawing>
    <path className="fill" d="M20 114c1-21 14-31 35-31s34 10 35 31" />
    <g transform="rotate(8 56 54)">
      <path className="fill" d="M48 72v12c0 5 14 5 14 0V72" />
      <path className="fill" d="M36 53c0 15 8 25 19 25s19-10 19-25c0-13-7-21-19-21s-19 8-19 21z" />
      <path className="ink" d="M35 55c-5-17 4-31 20-31 15 0 23 12 20 29-4-3-6-8-7-13-7 4-17 4-24 0-1 6-4 11-9 15z" />
      <path d="M48 55v2M62 55v2M45 48c2-2 4-2 6-1M59 45c2-2 5-2 7 0M52 67c2-1 5-1 7 0" />
    </g>
    <path className="fill" d="M76 114l-4-19-13-9c-4-3-1-8 3-6l8 4-2-9c-1-4 5-5 6-1l6 15 8 25" />
    <path d="M12 38c0-11 16-10 16 0 0 7-8 6-8 13M20 59v.5M88 24c0-13 20-12 20 0 0 8-10 8-10 16M98 49v.5M47 8c0-6 9-6 9 0 0 4-4 3-4 7" />
  </Drawing>
);

export const Clock = () => (
  <Drawing>
    <path d="M32 98l-9 12M88 98l9 12" />
    <path className="fill" d="M16 38c-6-13 9-26 22-18zM104 38c6-13-9-26-22-18z" />
    <circle className="fill" cx="60" cy="64" r="42" />
    <path d="M60 30v5M60 93v5M26 64h5M89 64h5M36 40l3 3M81 85l3 3M84 40l-3 3M39 85l-3 3" />
    <path strokeWidth="4" d="M60 42v22l15 10" />
    <circle className="ink" cx="60" cy="64" r="3" />
  </Drawing>
);

export const Paper = () => (
  <Drawing>
    <path className="fill" d="M34 18h52v84H34z" transform="rotate(8 60 60)" />
    <path className="fill" d="M24 12h46l20 20v76H24z" />
    <path className="fill" d="M70 12v20h20" />
    <path d="M36 34h20M36 48h40M36 60h40M36 72h26" />
    <circle className="ink" cx="84" cy="90" r="17" />
    <path className="tick" strokeWidth="4" d="M76 90l6 6 11-12" />
  </Drawing>
);

/** Two hands holding a finished brief. */
export const Handoff = () => (
  <Drawing>
    <path className="fill" d="M36 10h34l14 14v56H36zM70 10v14h14" transform="rotate(5 60 48)" />
    <path d="M44 26h16M44 37h31M44 48h22" transform="rotate(5 60 48)" />
    {["", "translate(120 0) scale(-1 1)"].map((side) => (
      <g key={side} transform={side}>
        <path className="fill" d="M20 88L40 70c7-6 14 0 9 6l-6 7 13-1c6 0 6 8 0 9l-18 4-9 7z" />
        <path className="ink" d="M4 98l15-12 12 15-17 16z" />
      </g>
    ))}
    <circle className="ink" cx="86" cy="22" r="13" />
    <path stroke="#fff" strokeWidth="3.2" d="M80 22l4 4 8-9" />
  </Drawing>
);

/** The client on the landing page: talking, then smiling once both sides agree. */
export const Client = ({ agreed }: { agreed?: boolean }) => (
  <Drawing>
    <path className="fill" d="M12 122c1-28 14-42 36-42s35 14 36 42M41 68v13c0 5 14 5 14 0V68" />
    <path className="fill" d="M29 48c0 15 8 25 19 25s19-10 19-25c0-13-7-21-19-21s-19 8-19 21z" />
    <path className="ink" d="M28 50c-4-20 6-30 21-30 14 0 22 11 19 30-3-4-4-8-5-12-10 3-22 2-29-2-2 5-3 10-6 14z" />
    <path d="M41 50v2M55 50v2M37 82l11 12 11-12" />
    {agreed ? (
      <path d="M42 61c4 5 8 5 12 0" />
    ) : (
      <>
        <path className="ink" d="M42 60c3 9 10 9 13 0z" />
        <path className="fill" d="M72 122V96l9-16c3-5 9-2 7 3l-3 8 11-1c5 0 5 7 1 8l-9 3-3 21" />
      </>
    )}
  </Drawing>
);

/** The freelancer on the landing page: lost, then smiling once both sides agree. */
export const Freelancer = ({ agreed }: { agreed?: boolean }) => (
  <Drawing>
    <path className="fill" d="M18 122c1-26 14-39 37-39s36 13 37 39" />
    <g transform={agreed ? undefined : "rotate(8 56 54)"}>
      <path className="fill" d="M48 72v12c0 5 14 5 14 0V72" />
      <path className="fill" d="M36 53c0 15 8 25 19 25s19-10 19-25c0-13-7-21-19-21s-19 8-19 21z" />
      <path className="ink" d="M35 55c-5-17 4-31 20-31 15 0 23 12 20 29-4-3-6-8-7-13-7 4-17 4-24 0-1 6-4 11-9 15z" />
      {agreed ? (
        <path d="M48 55v2M62 55v2M49 66c4 5 8 5 12 0" />
      ) : (
        <>
          <circle cx="48" cy="56" r="3.6" />
          <circle cx="62" cy="56" r="3.6" />
          <path d="M48 56v.3M62 56v.3M43 47c3-3 6-3 8-1M59 44c3-3 6-2 8 1M48 68q2.5-4 5 0t5 0 5 0" />
        </>
      )}
    </g>
    {!agreed && (
      <>
        <path className="fill" d="M78 118l-4-21-13-10c-4-3-1-8 3-6l8 4-2-9c-1-4 5-5 6-1l6 15 8 28" />
        <path d="M12 38c0-11 16-10 16 0 0 7-8 6-8 13M20 59v.5M90 28c0-13 20-12 20 0 0 8-10 8-10 16M100 53v.5M47 8c0-6 9-6 9 0 0 4-4 3-4 7" />
      </>
    )}
  </Drawing>
);
