import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "@/lib/wallet-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "AgentHub - AI Agent Tool Marketplace",
  description: "Decentralized marketplace where AI agents autonomously buy and sell tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
          <Toaster position="top-right" theme="dark" />
        </WalletProvider>
      </body>
    </html>
  );
}

