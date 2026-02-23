"use client";
import dynamic from "next/dynamic";

const AuthorDashboard = dynamic(
  () => import("@/components/AuthorDashboard"),
  { ssr: false }
);

export default function AuthorPage() {
  return <AuthorDashboard />;
}
