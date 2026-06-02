import { prisma } from "db";
import bcrypt from "bcrypt";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}
export const register = async (user: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: user.email,
    },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(user.password, 10);

  const newUser = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: user.name,
        email: user.email,
        password: hashedPassword,
      },
    });

    await tx.balance.create({
      data: {
        userId: createdUser.id,
        asset: "USD",
        available: 500,
        locked: 0,
      },
    });

    return createdUser;
  });

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
  };
};

export const login = async (user: LoginInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: user.email,
    },
    include:{
      balances:true
    }
    
  });

  if (!existingUser) {
    throw new Error("Invalid email or password");
  }

  const isPasswordCorrect = await bcrypt.compare(
    user.password,
    existingUser.password,
  );

  if (!isPasswordCorrect) {
    throw new Error("Invalid email or password");
  }

  return {
    id: existingUser.id,
    name: existingUser.name,
    email: existingUser.email,
     balances: existingUser.balances,
    
  };
};
