import { prisma } from "db";
import bcrypt from "bcrypt";
import type { tryCatch } from "bullmq";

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

  const newUser = await prisma.user.create({
    data: {
      name: user.name,
      email: user.email,
      password: hashedPassword,
    },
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
  };
};
