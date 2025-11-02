import { MedusaContainer, MedusaRequest } from "@medusajs/framework";
import { AdminUser, UserDTO } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

export const checkSuperUser = (user: UserDTO | AdminUser): boolean => {
  return !!user.metadata?.is_super_admin; // metadata: { is_super_admin: true },
};

export const getUserStoreIdFromGraph = async (
  container: MedusaContainer,
  user: UserDTO
): Promise<string | null> => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  console.log("XXXXXXXXXXXXXXX user XXXXXXXXXXXXXXXXXXXXX", user);

  const { data: users } = await query.graph({
    entity: "user",
    fields: ["id", "email"],
    filters: {
      id: [user.id],
    },
  });

  console.log("XXXXXXXXXXXXXXX users XXXXXXXXXXXXXXXXXXXXX", users);

  return null;

  // 	    const store = users[0].store;

  // const { data: users } = await query.graph({
  //   entity: "user",
  //   fields: ["store.id"],
  //   filters: { id: user.id },
  // });

  // console.log("XXXXXXXXXXXXXXX users?.[0] XXXXXXXXXXXXXXXXXXXXX", users);
  // // @ts-ignore
  // return users?.[0]?.store?.id ?? null;
};
