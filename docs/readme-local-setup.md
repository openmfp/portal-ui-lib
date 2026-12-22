# Local extension development: run a micro frontend locally inside a portal

A development instance of the portal can show micro frontends that run on your machine, next to the frontends it already hosts. You turn on the portal's **Local Development Mode** and give it the URL of your local `content-configuration.json`. The portal then loads your local frontend in place of, or in addition to, its own navigation nodes. This also works with a portal on another environment, for example production.

## Develop a micro frontend locally against a running portal: step by step

To run your local micro frontend inside a portal with Local Development Mode, follow these steps:

1. Serve your micro frontend locally, together with its `content-configuration.json`. With Angular, put `content-configuration.json` into the `assets` folder and run the app on `localhost:4200`. The file is then served at `http://localhost:4200/assets/content-configuration.json`.
2. In the portal, open the user menu (your initials in the top right corner) and choose **Settings**.
3. Select **Development** (Local extension development). The **Local Development Mode** form opens.
4. Switch on **Is Development Mode Active?**.
5. Under **Configuration URLs**, enter the URL where your content configuration is served, for example `http://localhost:4200/assets/content-configuration.json`, and choose **Add**. Add one URL for each `content-configuration.json`.
6. Optional: under **Service Provider Config**, add key/value pairs that your frontend should receive in its node context.
7. Choose **Save**. The page reloads, and the portal requests `content-configuration.json` from every configured URL.
8. Open the pages where your frontend is usually shown. The portal now shows your locally running version.

## Local Development Mode settings in the portal

The portal's **Local Development Mode** form is under user menu → **Settings** → **Development** (Local extension development). It has the following fields:

| Field                           | What it does                                                                                                                                                                                                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Is Development Mode Active?** | Turns local development on. While it is on and the configuration is saved, the portal loads the content configurations from the Configuration URLs.                                                                                                                                                   |
| **Configuration URLs**          | One or more URLs where a `content-configuration.json` is served, e.g. `http://localhost:4200/assets/content-configuration.json` or `http://localhost:4200/assets/content-configuration-global.json`. Use **Add** to add a URL, **Clear** to empty the input, and **×** to remove a URL from the list. |
| **Service Provider Config**     | Key/value pairs that the portal adds to every Luigi node's context. See "Pass values to your local frontend with Service Provider Config" below.                                                                                                                                                      |

In the Local Development Mode form, **Save** stores the settings and reloads the page. **Cancel** closes the form without changes.

## How the portal uses your local content-configuration.json

When **Is Development Mode Active?** is on in the Local Development Mode settings and the settings are saved, the development instance of the portal requests a `content-configuration.json` from each configured URL, for example `http://localhost:4200/assets/content-configuration.json`. The format of this file is described in [nodes configuration and content-configuration](readme-nodes-configuration.md).

If a URL returns a valid `content-configuration.json`, the portal adds the nodes it defines to the application. A local node overwrites an existing node when both have the same `entityType` and `pathSegment`. You can provide as many content configurations as you need. Add one Configuration URL for each. Every URL must be reachable from the portal domain and must serve a valid content configuration.

## Where your local frontend appears in the portal and where it is loaded from

To display your local frontend in the portal's development landscape, set the `entityType` of its node in your local `content-configuration.json`:

- `global`: the node is shown in the global navigation.
- `project`: the node is shown in the left-side navigation inside a project.

If the node has no `urlTemplateParams.url`, the portal loads the frontend from the host that serves the configuration file. For the Configuration URL `http://localhost:4200/assets/content-configuration.json`, this host is `http://localhost:4200`. Your locally running frontend gets a valid token, so you can test its integration with the other frontends hosted on the same portal.

## Pass values to your local frontend with Service Provider Config

The key/value pairs in the **Service Provider Config** field of the portal's Local Development Mode settings are added to every Luigi node's context, in its `serviceProviderConfig` field. For example, with `key1 = value1` and `key2 = value2`, a node looks like this:

```json
{
  "label": "Overview",
  "entityType": "global.topnav",
  "viewUrl": "/overview",
  "pathSegment": "overview",
  "context": {
    "serviceProviderConfig": {
      "key1": "value1",
      "key2": "value2"
    }
    // ... other Luigi node context properties
  }
  // ... other Luigi node properties
}
```

After you choose **Save** in the Local Development Mode form, the page reloads and the portal reads the new values.

## Troubleshooting local micro frontend development

### My local micro frontend node is not shown in the portal

If the portal in Local Development Mode does not show your local node, check the following:

- Check that the node's `entityType` in your `content-configuration.json` is set correctly (`global` or `project`).
- Check that **Is Development Mode Active?** is on and that you chose **Save** after changing the Local Development Mode settings.
- Check that the Configuration URL returns your `content-configuration.json` when you open it in the browser.

## Screenshots of the portal user menu Settings and the Local Development Mode form

These screenshots show where to turn on Local Development Mode in the portal (user menu → Settings → Development).

The user menu contains the entries **Profile**, **Settings** and **Sign out**. Choose **Settings** to open the settings:

![The user menu with Profile, Settings and Sign out](./img/img_1.png)

The **Local Development Mode** form contains the **Is Development Mode Active?** toggle, the **Configuration URLs** list and the **Service Provider Config** key/value pairs:

![The Local Development Mode form with the development mode toggle, Configuration URLs and Service Provider Config](./img/img_2.png)
