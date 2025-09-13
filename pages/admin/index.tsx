import { getSession, signOut } from "next-auth/react";
import type { GetServerSideProps } from "next";
import { Button, Container, Stack, Typography } from "@mui/material";

export default function AdminHome({ groupId }: { groupId: string }) {
  return (
    <Container sx={{ mt: 6 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h5">Panel del grupo: {groupId}</Typography>
        <Button
          variant="outlined"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          Cerrar sesión
        </Button>
      </Stack>

      {/* Aquí luego listaremos series y eventos */}
    </Container>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = await getSession(ctx);
  if (!session)
    return { redirect: { destination: "/admin/login", permanent: false } };
  return { props: { groupId: (session as any).groupId || "" } };
};
