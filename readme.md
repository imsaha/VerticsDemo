# Developer Guidelines

## ✅ General rule

- **Enable strict mode** in `tsconfig.json` (`"strict": true`).
- **Avoid `any` type.** Use explicit interfaces or utility types (`Partial<T>`, `Pick<T>`, etc.).
- **Prefer `const` over `let`**, and **avoid `var` entirely**.
- **Use named functions** for consistency: `function myFunc() {}`.
- **Use Functional Components Only.**
- **Use One component per file**
- **Avoid inline functions or styles** inside JSX — define before return for performance.
- **Use theme colors** and avoid use of custom color

## ✍️ Naming Conventions

| Category             | Format              | Example                         |
| -------------------- | ------------------- | ------------------------------- |
| Files / Folders      | `snake-case`        | `user-profile-card.tsx`         |
| Components / Classes | `PascalCase`        | `UserProfileCard()`             |
| Functions / Vars     | `camelCase`         | `getUserData()`                 |
| Service Files        | `<name>.service.ts` | `auth.service.ts`               |
| Type Files           | `<name>.types.ts`   | `auth.types.ts`                 |
| Barrel Export Files  | `index.ts`          | `export * from './grn.service'` |

## 📁 Folder Structure

```bash
public                      # Public files
src
│
├── assets                  # Static files (images, icons, fonts, etc.)
│   ├── fonts
│   └── images
├── components              # Reusable state-less components
├── controls                # Reusable state-full components
├── contexts                # React Context Providers
│   └── AuthContext.tsx     # Filename always suffixed with 'Context'
├── hooks                   # Custom React hooks
│   └── useAuth.tsx         # Filename always prefixed with 'use'
├── i18n                    # Translations and internationalization
├── services                # API / Service layer
│   ├── inventory
│   │   ├── grn.service.ts
│   │   ├── grn.types.ts
│   │   ├── item-master.service.ts
│   │   ├── item-master.types.ts
│   │   └── index.ts        # Barrel Export
│   └── auth
│       ├── auth.service.ts
│       ├── auth.types.ts
│       └── index.tsx       # Barrel Export
├── routes                  # Dynamic routing structure
│   ├── $tenant
│   │   └── $module
│   │       └── $menu
│   │           └── $screen
│   │               ├── list.tsx
│   │               ├── add.tsx
│   │               └── edit.tsx
│   └── inventory
│      ├── -components      # Route specific reusable component
│      ├── list.tsx
│      ├── add.tsx
│      └── edit.tsx
├── utils                   # Helper / utility functions
│   ├── extensions
│   ├── env-config.ts
│   └── index.ts            # Barrel Export
└── @types                  # Global TypeScript declarations
.prettierrc                 # Prettier configuration
.env.local                  # Local Environment file

```

## Recommended libraries

- @tanstack/react-query
- @tanstack/react-table
- @tanstack/react-router
- antd
- axios
- dayjs
- zustand
- react-hooks-form
- zod
- react-icons
