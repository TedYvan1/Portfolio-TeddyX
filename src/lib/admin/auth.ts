import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";

export const LOGIN_PATH = "/admin/login";

/**
 * Mis en cache pour la durée d'une requête (React cache) : le layout et la page partagent le même contrôle,
 * au lieu de refaire chacun deux allers-retours vers Supabase.
 *
 * Point d'entrée unique de l'admin (couche d'accès aux données) : à appeler dans chaque page ET chaque action.
 * Renvoie le client de session d'un administrateur, ou redirige vers la connexion.
 * La vraie barrière reste la base (RLS + public.is_admin()) : ce contrôle évite seulement d'afficher l'admin à un inconnu.
 */
export const requireAdmin = cache(async () => {
  // Toujours à la requête, jamais au build : la réponse dépend de la session, et des variables présentes au déploiement.
  await connection();
  if (!supabaseEnv()) redirect(LOGIN_PATH);
  const supabase = await createSessionClient();
  // getClaims vérifie la signature du jeton localement (clés asymétriques, JWKS en cache) ;
  // avec l'ancienne clé partagée, il interroge le serveur Auth comme getUser.
  const { data: auth } = await supabase.auth.getClaims();
  const claims = auth?.claims;
  if (!claims?.sub) redirect(LOGIN_PATH);

  // La vraie barrière : is_admin() est évalué par la base, avec le jeton de la session.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect(`${LOGIN_PATH}?refus=1`);

  return { supabase, user: { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" } };
});

export type AdminContext = Awaited<ReturnType<typeof requireAdmin>>;
