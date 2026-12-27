import React from "react";
export function Landscape() {
  return (
    <svg
      className="scene"
      viewBox="0 0 600 260"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <filter id="texture">
          <feTurbulence
            baseFrequency=".65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <g id="pine">
          <path d="M0 0l-8 23 4-2-9 19 6-3-10 20 15-4v12h4V53l15 4L7 37l6 3-9-19 4 2Z" />
        </g>
      </defs>
      <circle cx="368" cy="107" r="79" fill="#ff8552" />
      <path
        fill="#fff4dc"
        d="M120 81q4-7 26-8 30-38 62-3 30-6 41 11ZM433 59q8-8 30-9 29-28 47-2 28-1 36 11Z"
      />
      <path
        fill="#f6b38b"
        d="M0 210L166 125l31 8 76-49 107 62 120-53 100 21v150H0"
      />
      <path
        fill="#db7650"
        d="M40 226l178-87 42 14 66-29 35 14 100-60 139 68v120H40"
      />
      <path
        fill="#a74c37"
        d="M210 260l128-100 40-12 83-70-21 47 34-7 126 62v80"
      />
      <path fill="#204844" d="M0 260q142-112 281-66t319-91v157" />
      <path
        fill="#ffb670"
        d="M115 260q9-32 136-45t-55-35q211 15 83 42t20 38Z"
      />
      <g fill="#102f30">
        {[320, 350, 382, 402, 440, 470, 490, 512, 530, 561, 588, 600].map(
          (x, i) => (
            <use
              key={x}
              href="#pine"
              transform={`translate(${x} ${218 - i * 9 - (i % 3) * 17}) scale(${0.45 + i * 0.12})`}
            />
          ),
        )}
        <path d="M302 260Q475 188 600 165v95Z" />
      </g>
      <path d="M460 79V33" stroke="#352d26" strokeWidth="2" />
      <path fill="#ed5025" d="M461 33l35 9-35 9Z" />
      <path
        fill="none"
        stroke="#563628"
        strokeWidth="2"
        d="M265 52q7 0 10 5 3-6 11-7m12-15 7 4 8-6m-3 32 6 3 7-5"
      />
      <rect width="600" height="260" filter="url(#texture)" opacity=".11" />
    </svg>
  );
}
export function Cover({ i }) {
  return (
    <svg
      viewBox="0 0 330 140"
      width="100%"
      aria-hidden="true"
      style={{ background: ["#bcdad0", "#d4ccfb", "#ffd5a3"][i] }}
    >
      {
        [
          <g
            transform="translate(160 68) rotate(-12)"
            stroke="#153e3b"
            strokeWidth="3"
          >
            <rect
              x="-69"
              y="-42"
              width="144"
              height="100"
              rx="10"
              fill="#183f3c"
            />
            <rect
              x="-76"
              y="-50"
              width="144"
              height="100"
              rx="10"
              fill="#fff9df"
            />
            <path
              d="M-75-30H68M-19-10l-21 15 21 15M13-10L34 5 13 20M4-15-10 28"
              strokeWidth="5"
              fill="none"
            />
            {[-61, -50, -39].map((x) => (
              <circle key={x} cx={x} cy="-40" r="2" />
            ))}
          </g>,
          <g transform="translate(165 70) rotate(12)">
            {[2, 1, 0].map((j) => (
              <path
                key={j}
                transform={"translate(0 " + j * 21 + ")"}
                d="M-80-24 0-62 80-24 0 14Z"
                fill={["#fff7dd", "#9574ee", "#352656"][j]}
                stroke="#352656"
                strokeWidth="3"
              />
            ))}
            <ellipse cy="-24" rx="24" ry="13" fill="#794de6" />
          </g>,
          <g
            transform="translate(165 70) rotate(-12)"
            stroke="#533421"
            strokeWidth="3"
          >
            <rect
              x="-77"
              y="-40"
              width="154"
              height="93"
              rx="13"
              fill="#fa8150"
            />
            <path d="M-42-40l10-15h62l10 15" fill="#533421" />
            <circle r="47" cy="7" fill="#fff3ce" />
            <circle r="35" cy="7" fill="#392d24" />
            <circle cx="10" cy="-4" r="11" fill="#fff3ce" />
          </g>,
        ][i]
      }
      <path
        d="M56 30v24m-12-12h24m202 40v25m-12-12h24m-19-66v14m-7-7h14"
        stroke="#262927"
        strokeWidth="3"
      />
    </svg>
  );
}
