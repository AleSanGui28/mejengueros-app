// pages/admin/login.tsx
import type { GetServerSideProps } from "next";

export default function LegacyLogin() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async () => {
  return { redirect: { destination: "/", permanent: false } };
};
