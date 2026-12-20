/** @type {import('next').NextConfig} */
const remotePatterns = [];

if (process.env.S3_PUBLIC_BASE_URL) {
  try {
    const url = new URL(process.env.S3_PUBLIC_BASE_URL);
    remotePatterns.push({
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
    });
  } catch {
    // ignore invalid URL at build time
  }
}

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Evita que otra web nos incruste en un <iframe> para trucos de
          // clickjacking (hacer clic creyendo que se pulsa otra cosa).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // El navegador no debe "adivinar" el tipo de un archivo distinto
          // al que declaramos (mitiga algunos trucos de subida de archivos).
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nada en la web usa cámara, micro o ubicación: lo cerramos explícitamente.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    // `sharp` incluye binarios nativos; si Next intenta empaquetarlo igual
    // que el resto del código, falla en el runtime serverless de Vercel.
    // Esto le dice que lo deje como un require() normal de Node.
    serverComponentsExternalPackages: ["sharp"],
  },
};

export default nextConfig;
