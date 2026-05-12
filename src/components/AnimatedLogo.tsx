import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ease = (frame: number, input: [number, number], output: [number, number]) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => t * t * (3 - 2 * t),
  });

const draw = (frame: number, start: number, end: number) => ease(frame, [start, end], [0, 1]);

export function AnimatedLogo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftMountain = spring({ frame: frame - 2, fps, config: { damping: 18, stiffness: 170 } });
  const centerMountain = spring({ frame: frame - 7, fps, config: { damping: 18, stiffness: 170 } });
  const rightMountain = spring({ frame: frame - 12, fps, config: { damping: 18, stiffness: 170 } });
  const orbit = draw(frame, 18, 35);
  const shortOrbit = draw(frame, 30, 40);
  const mistOne = draw(frame, 38, 45);
  const mistTwo = draw(frame, 41, 48);
  const mistThree = draw(frame, 44, 51);
  const sparkScale = spring({ frame: frame - 45, fps, config: { damping: 13, stiffness: 220 } });
  const dotScale = spring({ frame: frame - 42, fps, config: { damping: 13, stiffness: 220 } });

  return (
    <svg className="animated-logo-svg" viewBox="0 0 400 400" role="img" aria-label="雾启工作室动态图标">
      <defs>
        <linearGradient id="animOrbit" x1="28" y1="281" x2="374" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#58ff45" />
          <stop offset="0.38" stopColor="#22e7b8" />
          <stop offset="0.72" stopColor="#17dce2" />
          <stop offset="1" stopColor="#24f3ee" />
        </linearGradient>
        <linearGradient id="animOrbitTail" x1="199" y1="301" x2="377" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#063173" stopOpacity="0" />
          <stop offset="0.3" stopColor="#074a98" stopOpacity="0.88" />
          <stop offset="0.7" stopColor="#0eb6cf" />
          <stop offset="1" stopColor="#20f0ec" />
        </linearGradient>
        <linearGradient id="animLeftPeak" x1="69" y1="268" x2="132" y2="174" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#045481" />
          <stop offset="0.54" stopColor="#1fd5bd" />
          <stop offset="1" stopColor="#54ff82" />
        </linearGradient>
        <linearGradient id="animMainPeak" x1="166" y1="98" x2="232" y2="226" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2ffff0" />
          <stop offset="0.54" stopColor="#14d9d3" />
          <stop offset="1" stopColor="#0877a7" />
        </linearGradient>
        <linearGradient id="animRightPeak" x1="246" y1="140" x2="309" y2="226" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#25fff0" />
          <stop offset="0.52" stopColor="#12cfcf" />
          <stop offset="1" stopColor="#07679b" />
        </linearGradient>
        <linearGradient id="animMist" x1="68" y1="164" x2="193" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#084989" />
          <stop offset="0.58" stopColor="#16c5d7" />
          <stop offset="1" stopColor="#27fff0" />
        </linearGradient>
        <filter id="animGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="logo-mountains">
        <g
          style={{
            opacity: ease(frame, [2, 13], [0, 1]),
            transform: `translateY(${(1 - leftMountain) * 28}px) scaleY(${0.72 + leftMountain * 0.28})`,
            transformOrigin: "126px 268px",
          }}
        >
          <path d="M64 267L126 174L178 223L141 188L80 269C73 270 68 270 64 267Z" fill="url(#animLeftPeak)" />
          <path d="M141 188L178 223L126 174Z" fill="#26e9cc" opacity="0.9" />
        </g>
        <g
          style={{
            opacity: ease(frame, [7, 18], [0, 1]),
            transform: `translateY(${(1 - centerMountain) * 32}px) scaleY(${0.7 + centerMountain * 0.3})`,
            transformOrigin: "214px 234px",
          }}
        >
          <path d="M178 223L214 98L255 158L216 234Z" fill="url(#animMainPeak)" />
          <path d="M214 98L255 158L216 190Z" fill="#26fff0" opacity="0.88" />
          <path d="M216 234L178 190L141 188L178 223Z" fill="#032c68" opacity="0.34" />
        </g>
        <g
          style={{
            opacity: ease(frame, [12, 23], [0, 1]),
            transform: `translateY(${(1 - rightMountain) * 28}px) scaleY(${0.74 + rightMountain * 0.26})`,
            transformOrigin: "264px 224px",
          }}
        >
          <path d="M216 234L263 141L331 224H302L264 168Z" fill="url(#animRightPeak)" />
          <path d="M224 213L263 141L264 168Z" fill="#2ffff0" opacity="0.5" />
          <path d="M302 224L264 168L331 224Z" fill="#075f93" opacity="0.55" />
        </g>
      </g>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M44 245C80 201 156 173 244 153C304 140 356 142 371 161C386 180 358 212 303 246C219 299 87 320 37 291C13 277 18 260 44 245Z"
          stroke="url(#animOrbit)"
          strokeWidth="16"
          strokeDasharray="850"
          strokeDashoffset={850 * (1 - orbit)}
          filter="url(#animGlow)"
        />
        <path
          d="M200 298C258 284 319 252 352 216C375 191 381 171 371 160"
          stroke="url(#animOrbitTail)"
          strokeWidth="7.5"
          strokeDasharray="260"
          strokeDashoffset={260 * (1 - shortOrbit)}
          opacity="0.96"
        />
      </g>

      <g fill="url(#animMist)">
        <path
          d="M68 159C91 157 121 157 151 157C161 157 162 164 150 165H70C63 165 62 161 68 159Z"
          style={{ opacity: mistOne, transform: `translateX(${(1 - mistOne) * -18}px)`, transformOrigin: "68px 159px" }}
        />
        <path
          d="M94 135C117 132 150 131 180 131C189 131 190 138 181 140H96C87 140 86 137 94 135Z"
          style={{ opacity: mistTwo, transform: `translateX(${(1 - mistTwo) * -18}px)`, transformOrigin: "94px 135px" }}
        />
        <path
          d="M120 145H191C202 145 203 153 191 154H123C114 154 112 147 120 145Z"
          style={{ opacity: mistThree, transform: `translateX(${(1 - mistThree) * -18}px)`, transformOrigin: "120px 145px" }}
        />
      </g>

      <circle
        cx="57"
        cy="205"
        r="4.6"
        fill="#57ff7f"
        style={{
          opacity: ease(frame, [42, 50], [0, 1]),
          transform: `scale(${Math.min(1, dotScale)})`,
          transformOrigin: "57px 205px",
        }}
      />
      <path
        d="M296 94C300 108 306 113 321 116C306 119 300 125 296 139C292 125 286 119 272 116C286 113 292 108 296 94Z"
        fill="#31fff2"
        style={{
          opacity: ease(frame, [45, 53], [0, 1]),
          transform: `scale(${Math.min(1, sparkScale)})`,
          transformOrigin: "296px 116px",
        }}
      />
    </svg>
  );
}
