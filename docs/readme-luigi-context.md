# Luigi Context

The [Luigi context](https://docs.luigi-project.io/docs/navigation-advanced?section=contexts) contains information about the current context, such as the user ID or API URLs.

## Portal Context: API URLs of often used services in the Luigi context

The `portalContext` field in the Luigi context provides API URLs to often used services:

```json
{
  "portalContext": {
    "accountsServiceApiUrl": "https://api.example.com/accounts/query",
    "organizationServiceApiUrl": "https://api.example.com/org/query"
  }
}
```

## Entity Context: information about the current entity in the Luigi context

The `entityContext` field in the Luigi context provides information about the current entity. For example, when the user navigates to a `project` or to a sub entity such as `project.component`, information about the project is provided.

Currently, information is provided for the entities `project` and `component`. Each key in `entityContext` is the name of an entity:

```json
"entityContext": {
    "project": {...},
    "component": {...}
}
```

### Project fields in the Luigi entityContext (id and user policies)

When the user navigates to a project, the Luigi context contains the field `entityContext.project`. It contains the following fields:

- `id`: the ID of the project.
- `policies`: the list of policies that the current user has in this project.

```json
"entityContext": {
   "project": {
      "id": "PROJECT_ID",
      "policies": ["POLICY_1","POLICY_2"] // policies for the current user in this project
    }
}
```

### Component fields in the Luigi entityContext (metadata service type, labels, annotations, tags)

For the entity `component`, the Luigi `entityContext` contains information from the metadata service. Currently, the following fields are available in `entityContext.component`:

```json
"entityContext": {
    "component": {
      "id": "...",
      "type": {
        "name": "...",
        "lifecycle": "...",
        "categories": ["..."]
      },
      "labels": [
          {
              "name": "...",
              "value": "..."
          }
      ],
      "annotations": [
           {
              "name": "...",
              "value": "..."
          }
      ],
      "tags": [
        "..."
      ]
    }
}
```
