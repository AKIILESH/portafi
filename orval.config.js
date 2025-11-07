// orval.config.js
export default {
  stockApi: {
    input: './src/api/openapi.yaml',
    output: {
      target: './src/api/generated.ts',
      client: 'react-query',
      esm: true,
      override: {
        mutator: {
          path: './src/api/api-instance.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
        },
      },
    },
  },
};