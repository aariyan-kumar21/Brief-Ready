/** The four stages as a road, for the landing page. On phones the sides are cropped so the names stay readable. */
const PINS = [
  { x: 421, y: 238, color: "var(--stage-request)", mark: "1", name: "Request", at: 485 },
  { x: 1204, y: 394, color: "var(--stage-understanding)", mark: "", name: "Understanding", at: 1138 },
  { x: 728, y: 572, color: "var(--lavender)", mark: "3", name: "Comparison", at: 793 },
  { x: 1415, y: 656, color: "var(--stage-brief)", mark: "4", name: "Brief", at: 1479 },
];
const REST = "M738 647C820 632 900 632 965 646C1010 664 1012 718 965 718C920 718 920 664 965 646C1030 616 1140 588 1153 632C1163 672 1158 688 1240 699C1300 707 1350 716 1396 725";

export const StageMap = () => (
  <div className="stage-map" data-show>
    <svg viewBox="10 140 1912 648" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="The four stages: request, understanding, comparison and brief">
      <path className="way" pathLength="1" strokeWidth="11" d="M421 314C560 340 740 332 900 308C1040 288 1180 272 1290 290C1380 306 1412 340 1412 378C1412 445 1330 468 1204 470C1060 476 900 458 770 463C600 470 520 510 520 570C520 640 610 656 728 648" />
      <g className="rest" strokeDasharray="4 18.5">
        <path strokeWidth="9.5" d={REST} />
        <path strokeWidth="4.5" stroke="#fff" d={REST} />
      </g>
      {/* Clouds, hills, trees, a sparkle and two flight paths. */}
      <path d="M236 381c-22 0-22-32 2-33 5-25 46-25 51 0 28 0 28 33 3 33zM1504 292c-28 0-28-39 2-40 7-34 55-34 61-4 32-2 35 44 6 44zM488 447l42-58 26 38 19-22 43 43M517 407l11 10 12-13M364 640l24 52h-48zM364 692v16M425 651l21 43h-42zM425 694v16" />
      <path d="M1429 494c-3-24 25-24 22 0 11 6 8 17 2 20 13 9 5 20-13 19-18 1-26-10-13-19-6-3-9-14 2-20zM1440 512v35M1487 448c-14 0-19 22-18 34 1 26 35 26 36 0 1-12-4-34-18-34zM1487 478v40M1758 332q4 18 20 21-16 4-20 21-4-17-20-21 16-3 20-21z" />
      <path strokeDasharray="13 10" d="M126 508c24 32 64 42 87 26 22-16 14-40-5-37-20 4-20 36 2 50 26 20 62 18 94-2M1605 480c36 4 84-14 94-44 5-32-22-46-35-28-10 18 12 42 42 30 26-8 44-28 46-52" />
      {PINS.map(({ x, y, color, mark, name, at }, i) => (
        <g key={name} className="stop" style={{ "--i": i } as React.CSSProperties}>
          <g transform={`translate(${x} ${y})`}>
            <path d="M0 72C-10 50-43 30-43-1A43 43 0 1 1 43-1C43 30 10 50 0 72z" fill={color} strokeWidth="5" />
            {mark ? (
              <text textAnchor="middle" y="13">
                {mark}
              </text>
            ) : (
              <g fill="currentColor" stroke="none">
                <path d="M-25 19L-9-6 2 9l7-8 16 18z" />
                <circle cx="7" cy="-10" r="5" />
              </g>
            )}
          </g>
          <text x={at} y={y + 18} textAnchor={at < x ? "end" : "start"}>
            {name}
          </text>
        </g>
      ))}
      <path className="settled" d="M663 244l10 10 22-25" />
    </svg>
  </div>
);
