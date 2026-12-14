export default function RoomBackground() {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        {/* Olive wall -> crisp white baseboard -> warm orange floor */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(156deg, #6A7135 0% 53%, #FFFFFF 53% 56.5%, #F2912C 56.5% 100%)",
          }}
        />
  
        {/* Subtle isometric-feel floor tile lines masked to the lower orange section */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            clipPath: "polygon(0 59%, 100% 35%, 100% 100%, 0 100%)",
            backgroundImage:
              "repeating-linear-gradient(156deg, transparent 0 38px, #4E5424 38px 40px), repeating-linear-gradient(66deg, transparent 0 38px, #4E5424 38px 40px)",
          }}
        />
      </div>
    );
  }