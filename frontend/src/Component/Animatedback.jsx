import { useEffect, useRef } from "react";

const AnimatedBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const numCurves = 20;
    let curves = [];

    // Initialize curves
    for (let i = 0; i < numCurves; i++) {
      curves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        cp1x: Math.random() * canvas.width,
        cp1y: Math.random() * canvas.height,
        cp2x: Math.random() * canvas.width,
        cp2y: Math.random() * canvas.height,
        speedX: 0.2 + Math.random() * 0.5,
        speedY: 0.2 + Math.random() * 0.5,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      curves.forEach((curve) => {
        ctx.beginPath();
        ctx.moveTo(curve.x, curve.y);
        ctx.bezierCurveTo(
          curve.cp1x, curve.cp1y,
          curve.cp2x, curve.cp2y,
          curve.x + 50, curve.y + 50
        );
        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Move control points for animation
        curve.cp1x += curve.speedX;
        curve.cp1y += curve.speedY;
        curve.cp2x -= curve.speedX / 2;
        curve.cp2y -= curve.speedY / 2;

        // Reset if out of bounds
        if (curve.cp1x > canvas.width) curve.cp1x = 0;
        if (curve.cp1y > canvas.height) curve.cp1y = 0;
        if (curve.cp2x < 0) curve.cp2x = canvas.width;
        if (curve.cp2y < 0) curve.cp2y = canvas.height;
      });

      requestAnimationFrame(animate);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full -z-10" />;
};
export default AnimatedBackground;
