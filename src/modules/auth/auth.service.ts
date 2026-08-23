
import { hashPassword } from "../../utils/password";
import { generateAccessToken } from "../../utils/jwt";
import type { RegisterInput } from "./auth.schema";
import { prisma } from "../../../lib/prisma";
import type { LoginInput } from "./auth.schema";
import { comparePassword } from "../../utils/password";
import {
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} from "../../utils/refresh-tokens";

export async function registerUser(input: RegisterInput) {
  const { name, email, password } = input;

  // Check whether the email is already registered.
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Hash password using bcrypt with cost factor 12.
  const passwordHash = await hashPassword(password);

  /*
   * Create the user, organization and membership atomically.
   *
   * If any operation fails, Prisma rolls the entire transaction back.
   */
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: `${name}'s Organization`,
      },
    });

    const membership = await tx.orgMember.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: "org_admin",
      },
    });

    return {
      user,
      organization,
      membership,
    };
  });

  const accessToken = generateAccessToken({
    sub: result.user.id,
    orgId: result.organization.id,
    role: result.membership.role,
  });

  return {
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
    },
    organization: {
      id: result.organization.id,
      name: result.organization.name,
    },
    accessToken,
  };
}


export async function loginUser(input: LoginInput) {
  const { email, password } = input;

  // Find the user by normalized email.
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  // Use the same generic error for unknown email and wrong password.
  // This prevents user/account enumeration.
  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // Compare the supplied password with the bcrypt password hash.
  const passwordValid = await comparePassword(
    password,
    user.passwordHash,
  );

  if (!passwordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  /*
   * A user can belong to multiple organizations.
   *
   * For this authentication flow we need an organization context.
   * We retrieve one active membership for the user.
   */
  const membership = await prisma.orgMember.findFirst({
    where: {
      userId: user.id,
    },
    include: {
      organization: true,
    },
  });

  if (!membership) {
    throw new Error("ORGANIZATION_MEMBERSHIP_NOT_FOUND");
  }

  const accessToken = generateAccessToken({
    sub: user.id,
    orgId: membership.organizationId,
    role: membership.role,
  });

  const refreshToken = generateRefreshToken();

const refreshTokenHash = hashRefreshToken(refreshToken);

const refreshTokenExpiresAt = getRefreshTokenExpiry();

await prisma.refreshToken.create({
  data: {
    userId: user.id,
    tokenHash: refreshTokenHash,
    expiresAt: refreshTokenExpiresAt,
  },
});

return {
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
  },

  organization: {
    id: membership.organization.id,
    name: membership.organization.name,
  },

  role: membership.role,

  accessToken,
  refreshToken,
};
}

export async function refreshAccessToken(
  rawRefreshToken: string,
) {
  if (!rawRefreshToken) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: {
        include: {
          memberships: {
            include: {
              organization: true,
            },
          },
        },
      },
    },
  });

  if (!storedToken) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  if (storedToken.revokedAt) {
    throw new Error("REFRESH_TOKEN_REVOKED");
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new Error("REFRESH_TOKEN_EXPIRED");
  }

  const membership = storedToken.user.memberships[0];

  if (!membership) {
    throw new Error("ORGANIZATION_MEMBERSHIP_NOT_FOUND");
  }

  const newAccessToken = generateAccessToken({
    sub: storedToken.user.id,
    orgId: membership.organizationId,
    role: membership.role,
  });

  // Rotate the refresh token.
  const newRefreshToken = generateRefreshToken();
  const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
  const newRefreshTokenExpiresAt = getRefreshTokenExpiry();

  await prisma.$transaction(async (tx) => {
    // Revoke the old refresh token.
    await tx.refreshToken.update({
      where: {
        id: storedToken.id,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    // Store the new refresh token.
    await tx.refreshToken.create({
      data: {
        userId: storedToken.user.id,
        tokenHash: newRefreshTokenHash,
        expiresAt: newRefreshTokenExpiresAt,
      },
    });
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logoutUser(
  rawRefreshToken: string,
) {
  if (!rawRefreshToken) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: {
      tokenHash,
    },
  });

  if (!storedToken) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  if (storedToken.revokedAt) {
    throw new Error("REFRESH_TOKEN_REVOKED");
  }

  await prisma.refreshToken.update({
    where: {
      id: storedToken.id,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return {
    message: "Logged out successfully",
  };
}