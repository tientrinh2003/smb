// components/Header.tsx
import Image from "next/image";

export default function Header() {
  return (
    <header className="bg-white shadow flex items-center px-6 py-3">
      <Image src="/logo.png" alt="Logo" width={40} height={40} className="mr-2" />
      <h1 className="text-xl font-semibold text-blue-600">
        SBM
      </h1>
    </header>
  );
}
