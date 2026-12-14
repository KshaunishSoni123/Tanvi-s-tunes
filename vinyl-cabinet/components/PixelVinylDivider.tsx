type Props = {
    centerColor?: string;
  };
  
  export default function PixelVinylDivider({ centerColor = "#F2912C" }: Props) {
    return (
      <div className="my-7 flex items-center justify-center" aria-hidden="true">
        <svg
          viewBox="0 0 160 32"
          className="pixel-art h-7 w-auto"
          shapeRendering="crispEdges"
        >
          {/* Left dots */}
          <rect x="4" y="15" width="3" height="3" fill="#1F1815" />
          <rect x="11" y="15" width="3" height="3" fill="#1F1815" />
          <rect x="18" y="15" width="3" height="3" fill="#1F1815" />
  
          {/* Left mini vinyl */}
          <rect x="30" y="7" width="12" height="18" fill="#1F1815" />
          <rect x="27" y="10" width="18" height="12" fill="#1F1815" />
          <rect x="33" y="13" width="6" height="6" fill="#FFD147" />
          <rect x="35" y="15" width="2" height="2" fill="#1F1815" />
          <rect x="39" y="10" width="2" height="2" fill="#FFF8E7" />
  
          {/* Spacer dot */}
          <rect x="52" y="15" width="3" height="3" fill="#1F1815" />
  
          {/* Center main vinyl */}
          <rect x="72" y="2" width="16" height="28" fill="#1F1815" />
          <rect x="68" y="5" width="24" height="22" fill="#1F1815" />
          <rect x="65" y="9" width="30" height="14" fill="#1F1815" />
          {/* Center label */}
          <rect x="75" y="11" width="10" height="10" fill={centerColor} />
          <rect x="79" y="15" width="2" height="2" fill="#1F1815" />
          {/* Vinyl pixel sheen */}
          <rect x="85" y="6" width="2" height="2" fill="#FFF8E7" />
          <rect x="87" y="8" width="2" height="2" fill="#FFF8E7" />
          <rect x="71" y="22" width="2" height="2" fill="#FFF8E7" />
          <rect x="73" y="24" width="2" height="2" fill="#FFF8E7" />
  
          {/* Spacer dot */}
          <rect x="105" y="15" width="3" height="3" fill="#1F1815" />
  
          {/* Right mini vinyl */}
          <rect x="118" y="7" width="12" height="18" fill="#1F1815" />
          <rect x="115" y="10" width="18" height="12" fill="#1F1815" />
          <rect x="121" y="13" width="6" height="6" fill="#6A7135" />
          <rect x="123" y="15" width="2" height="2" fill="#1F1815" />
          <rect x="127" y="10" width="2" height="2" fill="#FFF8E7" />
  
          {/* Right dots */}
          <rect x="139" y="15" width="3" height="3" fill="#1F1815" />
          <rect x="146" y="15" width="3" height="3" fill="#1F1815" />
          <rect x="153" y="15" width="3" height="3" fill="#1F1815" />
        </svg>
      </div>
    );
  }