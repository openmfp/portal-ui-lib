# Configure micro frontend nodes in content-configuration.json for the portal

This document shows you how to create the `content-configuration.json` configuration file for your micro frontend application in the portal. It also describes the parameters the file can contain.
In general, this file contains [Luigi configuration](#luigi-standard-configuration-parameters-for-portal-nodes) values and also [portal specific configuration](#portal-specific-configuration-parameters-for-portal-nodes) values.

## Register the content-configuration.json file with the portal through an Extension

To create a micro frontend that is displayed in the portal, you need to create a `content-configuration.json` configuration file. This file contains [Luigi](https://luigi-project.io/) configuration and Portal configuration.

The deployed portal server picks up the `content-configuration.json` file at runtime. Therefore, the file must be reachable from the domain the portal server is deployed on.
You register the micro frontend with the portal through the portal's Extension mechanism.
Technically, an Extension is a Custom Resource Definition of Kubernetes.
It is a dedicated resource in the Kubernetes cluster, and this resource contains the URL to the `content-configuration.json` file of your application.

## Structure and example of the content-configuration.json file

The `content-configuration.json` file of a portal micro frontend has the following structure:

```ts
const contentConfiguration = {
  name: 'example',
  luigiConfigFragment: {
    data: {
      viewGroup: {
        preloadSuffix: '',
        requiredIFramePermissions: {
          allow: [''],
          sandbox: [''],
        },
      },
      nodes: [
        {
          pathSegment: '',
          label: '',
          urlSuffix: '',
          entityType: '',
        },
      ],
      userSettings: {
        groups: {
          group_id: {
            label: '',
            viewUrl: '',
            title: '',
            settings: {},
          },
        },
      },
      targetAppConfig: {
        'example.integration': {
          urlTemplateParams: {},
        },
        'example.app': {
          crossNavigation: {
            inbounds: {
              'Samples-view': {
                semanticObject: '',
                action: '',
                pathSegment: '',
              },
            },
          },
        },
      },
      texts: [
        {
          locale: '',
          textDictionary: {
            text: '',
          },
        },
      ],
    },
  },
};
```

Here is another example of a `content-configuration.json` file with actual values:

```ts
const contentConfiguration: ContentConfiguration = {
  name: 'example',
  luigiConfigFragment: {
    data: {
      viewGroup: {
        preloadSuffix: '/#/preload',
        requiredIFramePermissions: {
          allow: ['clipboard-read'],
          sandbox: ['allow-forms'],
        },
      },
      nodeDefaults: {
        isolateView: false,
      },
      nodes: [
        {
          label: '{{sample}}',
          children: [
            {
              pathSegment: ':someId',
              label: 'Child Sample',
              hideFromNav: true,
              virtualTree: true,
              urlSuffix: '/#sample-child/:someId',
              context: {
                sampleInstanceId: ':someId',
              },
              navHeader: {
                useTitleResolver: true,
              },
              titleResolver: {
                request: {
                  url: 'https://path.to/your/rest/${someId}',
                  method: 'GET',
                  headers: {},
                  body: {},
                },
                titlePropertyChain: 'result.name',
                iconPropertyChain: 'result.pictureUrl',
                fallbackTitle: 'Sample Entity',
                fallbackIcon: 'course-book',
                prerenderFallback: false,
              },
              defineEntity: {
                id: 'sampleEntity',
                contextKey: 'sampleInstanceId',
                dynamicFetchId: 'sample',
              },
            },
          ],
          pathSegment: 'sample',
          entityType: 'project',
          hideFromNav: false,
          icon: 'manager',
          isolateView: false,
          virtualTree: true,
          hideSideNav: false,
          loadingIndicator: { enabled: true },
          urlSuffix: '/sample',
          category: {
            label: 'Samples',
            collapsible: false,
          },
          requiredIFramePermissions: {
            allow: ['clipboard-read', 'clipboard-write'],
            sandbox: ['allow-forms'],
          },
        },
      ],
      userSettings: {
        groups: {
          account: {
            label: 'Account',
            sublabel: 'Account',
            icon: 'account',
            title: 'Account Settings',
            viewUrl: 'https://url.to.mf',
            settings: {
              name: { type: 'string', label: 'Name', isEditable: true },
              checkbox: {
                type: 'boolean',
                label: 'Checkbox',
                isEditable: false,
                style: 'checkbox',
              },
              enum: {
                type: 'enum',
                style: 'button',
                label: 'Label',
                options: ['option1', 'option2', 'option3'],
                description: 'Description',
              },
            },
          },
        },
      },
      targetAppConfig: {
        'example.integration': {
          urlTemplateParams: {},
        },
        'example.app': {
          crossNavigation: {
            inbounds: {
              'Sample-view': {
                semanticObject: 'Sample',
                action: 'view',
                pathSegment: '/projects/:projectId/samples',
              },
            },
          },
        },
      },
      texts: [
        {
          locale: '',
          textDictionary: {
            sample: 'Sample',
          },
        },
        {
          locale: 'en',
          textDictionary: {
            sample: 'Sample',
          },
        },
        {
          locale: 'de',
          textDictionary: {
            sample: 'Beispiel',
          },
        },
      ],
    },
  },
};
```

### Luigi Standard Configuration Parameters for portal nodes

The portal iterates over the `nodes` in the `content-configuration.json` file and adds them to the frame navigation.
Each node can contain the following Luigi navigation parameters:

- [label](https://docs.luigi-project.io/docs/navigation-configuration/?section=label)
- [pathSegment](https://docs.luigi-project.io/docs/navigation-configuration/?section=pathsegment)
- [externalLink](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=externallink)
- [hideFromNav](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=hidefromnav)
- [icon](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=icon)
- [isolateView](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=isolateview)
- [virtualTree](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=virtualtree)
- [hideSideNav](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=hidesidenav)
- [loadingIndicator](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=loadingindicatorenabled)
- [category](https://docs.luigi-project.io/docs/navigation-configuration/?section=category)
- [visibleForFeatureToggles](https://docs.luigi-project.io/docs/navigation-parameters-reference?section=visibleforfeaturetoggles)

The `userSettings` configuration in `content-configuration.json` allows you to open a user settings dialog.

- `groups` contains different categories for user settings, for example Account, Theming, and so on.
  For more information, read the [Luigi user settings documentation](https://docs.luigi-project.io/docs/user-settings).

#### Turn off the loading indicator for portal nodes whose page doesn't use Luigi Client

Luigi covers a node's view with a loading indicator and hides it once the micro frontend has loaded, which Luigi learns from Luigi Client in the page.
A page that doesn't use Luigi Client, such as an external website, never reports this, so it stays covered by the loading indicator.
For such a node, turn the loading indicator off, as the [Luigi documentation](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=loadingindicatorenabled) recommends for iframes without Luigi Client:

```json
{
  "pathSegment": "example",
  "label": "Example",
  "url": "https://example.com",
  "loadingIndicator": {
    "enabled": false
  }
}
```

Without the loading indicator, Luigi's [pageErrorHandler](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=pageerrorhandler) doesn't work for the node.

### Portal Specific Configuration Parameters for portal nodes

In the `content-configuration.json` file, the portal supports the following additional Portal-specific parameters on node level:

- **url** = [viewUrl](https://docs.luigi-project.io/docs/navigation-configuration/?section=viewurl) - it is recommended to use the **urlSuffix** property instead, so that all links are relative to the micro frontend and no absolute URLs are required.

- **children** - contains child elements. The children nodes can have the following Luigi navigation parameters: **pathSegment**, **label**, **hideFromNav**, **icon**, **useHashRouting**, **virtualTree**, **urlSuffix** and **category**.
  To build the viewUrl of the child node, the **urlSuffix** property of the parent is used: `urlTemplateParams.url`+`node.urlSuffix`+`child.urlSuffix`.

- **visibleForEntityContext** - allows you to filter the nodes that are shown based on the [entity context](./readme-luigi-context.md#entity-context-information-about-the-current-entity-in-the-luigi-context). Currently, the backend provides an entity context for the entities `project` and `component`. A node is shown if the entity context provides all values required by the filter. For this, the [_.isMatch](https://lodash.com/docs/4.17.15#isMatch) function is used. The filter has the following format:

```json
"visibleForEntityContext": {
   "entity1": {
      "id": "abc",
      ...
   },
   "entity2": {
      "id": "def",
      ...
   }
}
```

- **visibleForContext** - allows you to filter the nodes that are shown based on the [context](./readme-luigi-context.md). In this field, you can define a [JMESPath](https://jmespath.org/specification.html) query. When the query evaluates to `true`, the node is shown.

- **configurationMissing** - allows you to show a "configuration missing" page based on the [context](./readme-luigi-context.md). In this field, you can define a [JMESPath](https://jmespath.org/specification.html) query. When the query evaluates to `true`, the "configuration missing" page is shown; otherwise, the normal page is shown.

- **networkVisibility** - if set to `internal`, the node is replaced by a "VPN needed" page when the user is not on the corporate network. See [the `no-vpn` web component](./readme-web-components-customizations.md#the-no-vpn-web-component-for-luigi-nodes-with-networkvisibility-internal).

- **configurationHint** - allows you to customize the "configuration missing" page with an extension-specific hint.

- **configurationLink** - allows you to customize the "configuration missing" page with an extension-specific link.

- **urlSuffix** - if no URL property is defined, the **viewUrl** of the node is built as `urlTemplateParams.url`+`node.urlSuffix`. For most cases, it is recommended to omit **urlTemplateParams.url** to avoid absolute URLs in the `content-configuration.json` file. When **urlTemplateParams.url** is omitted, the host URL of the micro frontend is used as the base URL, as the following note explains.

  > NOTE: The **url** property in the **urlTemplateParams** defines the base URL of the micro frontend. If it is omitted,
  > the host URL of the micro frontend is taken. For example: When the `content-configuration.json` is loaded from `https://my.microfrontend.com/assets/content-configuration.json`, the **url** property will be `https://my.microfrontend.com/`. This allows you to omit the absolute URL in case your micro frontend will be served from different domains.

- **requiredIFramePermissions** (optional) - allows you to define required [feature policies](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/featurePolicy) and sandbox permissions. They are applied to the iframe's `allow` and `sandbox` attributes. For single page application micro frontends, it is recommended to specify them in the **requiredIFramePermissions** of the **viewGroup** object in `luigiConfigFragment.data` instead.

- [viewGroup](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=viewgroup) - can have a **preloadSuffix** property, which defines a **preloadUrl** that is added to the global **viewGroupSettings**. The URL is built as follows: `urlTemplateParams.url`+`viewGroup.urlSuffix`. The **viewGroup** can also contain **requiredIFramePermissions** with `allow` and `sandbox` values for single page application micro frontends.

- **showBreadcrumbs** - if set to `false`, a breadcrumbs header is not shown for this node.

- **targetAppConfig** - defines the Portal configurations.

- **texts** - defines the text dictionary for localization (i18n). Text in double curly braces defined in `content-configuration.json` is replaced by the value of the dictionary. For example, the node label `"{{sample}}"` is replaced by the value of the `sample` key in the `textDictionary`.

### Entity types, defineEntity and slots for portal navigation nodes in content-configuration.json

The following node parameters in the `content-configuration.json` file of a portal micro frontend relate to entity types:

- **entityType** - defines the location within the Portal navigation tree under which this node is added. Currently, there is one **entityType** predefined in the Portal: "global". The **entityType** correlates with a particular route in the Portal, so it defines the base route to which your micro frontend's pathSegment is added.
  - Example ("global"): If the [pathSegment](https://docs.luigi-project.io/docs/navigation-configuration/?section=pathsegment) of the child node is `overview` and **entityType** is `global`, the node is shown in the Portal's global navigation and the resulting route is `/overview`.
  - Example ("project"): A project has a dynamic URL part. If the child **pathSegment** is "overview" and the **entityType** is "project", the URL is `/project/123ProjectId/overview`.

  > NOTE: The **projectId** is available in the Luigi context object and can be retrieved by the micro frontend using the [initListener](https://docs.luigi-project.io/docs/luigi-client-api/?section=addinitlistener) / [contextUpdateListener](https://docs.luigi-project.io/docs/luigi-client-api/?section=addcontextupdatelistener).
  > For example: `LuigiClient.addInitListener((context) => console.log(context.projectId))`.

- **defineEntity** - defines a new **entityType**, that is, a new location in the Portal navigation tree under which other micro frontends can add their nodes by setting their **entityType** to it. Next to the mandatory **id**, you can specify additional properties to dynamically fetch additional micro frontends from the extension manager for a particular entity instance: **dynamicFetchId** specifies the ScopeType, **contextKey** defines the property key in the Luigi context that holds the instance id, and **additionalContextKeys** allows you to specify extra context keys from the Luigi context to be included in the dynamic fetch context.
  - Static example:

    ```json
      "nodes": [{
          "label": "{{sample}}",
          "pathSegment": "sample",
          "entityType": "project",
          "urlSuffix": "/sample",
          "defineEntity": {
            "id": "custom"
          }
      }]
    ```

    In this configuration, a node is specified that is added under the **project** entity and itself defines a new entity named **custom**. Other micro frontends can add themselves under this node by specifying the entityType **project.custom**.

    > NOTE: Nested entity type definitions can be referenced by concatenating all entity types (except the "special" entity type **global**), separated by a dot.

  - Dynamic example:

    ```json
      "nodes": [{
          "label": "{{sample}}",
          "pathSegment": "sample",
          "entityType": "project",
          "urlSuffix": "/sample",
          "children": [{
              "pathSegment": ":someId",
              "label": "Child Sample",
              "urlSuffix": "/#sample-child/:someId",
              "context": {
                "sampleInstanceId": ":someId"
              },
              "defineEntity": {
                "id": "sampleEntity",
                "contextKey": "sampleInstanceId",
                "dynamicFetchId": "sample",
                "additionalContextKeys": ["tenantId"]
              }
          }]
      }]
    ```

    Unlike the static example, the dynamic example defines **dynamicFetchId** and **contextKey**, so additional nodes are fetched from the extension manager for this entity type. The **additionalContextKeys** property allows you to include extra context values (for example, `tenantId`) in the dynamic fetch context alongside the main entity instance id.

    For example, a route `/projects/123ProjectId/sample/123someId` results in a request with the following data:
    - Entity Type: `sample` - the dynamicFetchId
    - Entity Id: `123sampleId` - this value is retrieved from the node **context** object, specified by the `contextKey` property.
    - Entity context information: `{ project: '123ProjectId', tenantId: '456tenantId' }` - Extension Type/Id pairs for all dynamic parent entities, including values from `additionalContextKeys`.

    The extension manager maps this data to its corresponding SCOPES and filters and returns the relevant extension instances.
    The retrieved nodes are then added as children to the entity navigation node.

    You can additionally specify the following properties under `defineEntity`:
    - `label`: The (localized) entity label
    - `pluralLabel`: The (localized) entity plural label

- **defineSlot** - a node that defines an entity can provide a structure for its direct child nodes by defining slot nodes, which have the **defineSlot** property set. If the value of **defineSlot** is an empty string, the slot is the default slot. Additionally, you can define a category for a slot node, so that all extension nodes assigned to that slot are part of that category.

  - Example:

    ```json
      "nodes": [{
          "label": "{{sample}}",
          "pathSegment": "sample",
          "entityType": "project",
          "urlSuffix": "/sample",
          "defineEntity": {
            "id": "sampleEntity"
          },
          "children": [{
              "defineSlot": "firstSlot"
            },{
              "defineSlot": ""
            },{
              "defineSlot": "settings",
              "category": {
                "label": "{{settings}}",
                "id": "settings"
              }
          }]
      }]
    ```

- **navSlot** - the id of the slot (defined with **defineSlot**) to which a navigation node is added.

- **order** - a number that is used for ordering the node within the entity child list or within a particular slot, if defined. This property can also be applied to a category.

  > NOTE: Nodes without a category are always sorted on top.

### Title resolver and navigation header for portal nodes in content-configuration.json

A title resolver configuration on a node in the `content-configuration.json` file allows the portal to fetch micro frontend specific data outside the micro frontend application. This data can then be used to show a dynamic navigation header.

- **titleResolver** - basically a [fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) configuration including a simple result processing to extract display title and image URL data. The configuration object has the following properties:
  - **request** - the request configuration consists of a **url** property to fetch the data from, as well as optional **method**, **headers** and **body** properties (see the corresponding parameters [here](https://developer.mozilla.org/en-US/docs/Web/API/fetch#parameters)).
  - **titlePropertyChain** - dot-separated property chain to the title string inside the result object
  - **iconPropertyChain** - dot-separated property chain to the icon string inside the result object
  - **fallbackTitle** - a string that is used as the title in case of a fetch error
  - **fallbackIcon** - a string that is used as the icon in case of a fetch error
  - **prerenderFallback** - if set to true, the fallback icon and title are displayed while the live values are fetched.

  You can reference data in the current node context by using the syntax ${contextPropertyKey}, which is replaced by its value, for example to fetch values for a dynamic node or to pass a token to the authorization header.

- **navHeader** - if defined on a node, a navigation header section is shown above the left-side navigation entries. There are two options to define it:
  - statically, by setting the **icon**, **label** and optionally **type** properties, where **icon** can be a URL to an image or an identifier of an icon.
  - dynamically, by setting the **useTitleResolver** property to **titleResolver**.

### Feature toggles for portal nodes in content-configuration.json

Feature toggles are a way to mark new or experimental features, so they are hidden before they are ready for release.

> **NOTE:** New features should always be hidden behind feature toggles until they are reviewed and stable.

Luigi offers feature toggle functionality, which you can add to your `content-configuration.json` file.
To learn how to use feature toggles, see the "Use Feature Toggles in Luigi" section in this [document](https://docs.luigi-project.io/docs/advanced-scenarios/?section=expert-scenarios). After setting a feature toggle, you can restrict the visibility of certain nodes/links in the left-side navigation using the [visibleForFeatureToggles](https://docs.luigi-project.io/docs/navigation-parameters-reference/?section=visibleforfeaturetoggles) parameter, for example:

```json
"nodes": [{
    "pathSegment" : "home",
    "label" : "{{home}}",
    "hideSideNav": true,
    "icon": "home",
    "entityType": "global",
    "visibleForFeatureToggles":["home"],
    "defineEntity" : {
      "id" : "home"
    }
}]
```

Once you set a feature toggle in the configuration, the respective feature is not visible by default.
To make it visible, enable the Feature Toggles user setting by setting the following environment variable:

```
  UI_OPTIONS='enableFeatureToggleSetting'
```

You can then manage your feature toggles in the UI. Alternatively, you can activate a feature by adding the `?ft=<feature-toggle>` URL query parameter.
For the `home` feature toggle in the example above, the query parameter is `?ft=home`.
You can enable multiple feature toggles by providing a comma-separated list of feature toggles, for example `?ft=home,project,v1`.

To retrieve the active feature toggles from within your micro frontend application, use the Luigi Client to [get a list of active feature toggles](https://docs.luigi-project.io/docs/luigi-client-api?section=getactivefeaturetoggles):

```javascript
if (LuigiClient.getActiveFeatureToggles().includes('FeatureToggle1')) {
  //display content
}
```

## Additional Luigi Client features for portal micro frontends

If you need modals or alerts in your micro frontend, you must use the [Luigi Client APIs](https://docs.luigi-project.io/docs/luigi-client-api) to implement them in order to maintain a consistent user interface across the Portal. Instead of being confined to the micro frontend area, these messages are displayed as if they are part of the bigger main application.

### Show a confirmation modal in a portal micro frontend with LuigiClient showConfirmationModal

Luigi provides a modal element that you can use if you want to get a confirmation from the user before executing a certain operation. To keep a consistent user interface across the Portal, you must use Luigi's [showConfirmationModal](https://docs.luigi-project.io/docs/luigi-client-api/?section=showconfirmationmodal) function to add a modal to your micro frontend.

Example:

```javascript
import LuigiClient from '@luigi-project/client';

const settings = {
  type: 'confirmation',
  header: 'Confirmation',
  body: 'Are you sure you want to do this?',
  buttonConfirm: 'Yes',
  buttonDismiss: 'No',
};
LuigiClient.uxManager()
  .showConfirmationModal(settings)
  .then(() => {
    // Logic to execute when the confirmation modal is confirmed
  });
```

### Show an alert in a portal micro frontend with LuigiClient showAlert

Luigi allows you to configure an alert that informs the user of an error or provides other information. To keep a consistent user interface across the Portal, use Luigi's [showAlert](https://docs.luigi-project.io/docs/luigi-client-api/?section=showalert) function to add an alert to your micro frontend.

Example:

```javascript
import LuigiClient from '@luigi-project/client';

const settings = {
  text: 'Ut enim ad minim veniam, {goToHome} quis nostrud exercitation ullamco {relativePath}. Duis aute irure dolor {goToOtherProject}',
  type: 'info',
  links: {
    goToHome: { text: 'homepage', url: '/overview' },
    goToOtherProject: { text: 'other project', url: '/projects/pr2' },
    relativePath: { text: 'relative hide side nav', url: 'hideSideNav' },
  },
  closeAfter: 3000,
};
LuigiClient.uxManager()
  .showAlert(settings)
  .then(() => {
    // Logic to execute when the alert is dismissed
  });
```

### Localization (i18n) of portal micro frontends and content-configuration.json texts

Luigi offers the functions [getCurrentLocale](https://docs.luigi-project.io/docs/luigi-client-api/?section=getcurrentlocale) and [setCurrentLocale](https://docs.luigi-project.io/docs/luigi-client-api/?section=setcurrentlocale) for your micro frontend. It also offers the Portal-specific [**texts** parameter](#portal-specific-configuration-parameters-for-portal-nodes) used in the `content-configuration.json` [example](#structure-and-example-of-the-content-configurationjson-file). This allows you to translate the side navigation and settings dialog entries.

The **texts** parameter is an array of entries with a `locale` and a `textDictionary`. Text in double curly braces, such as the node label `{{sample}}`, is replaced by the value of the dictionary, here the value of the `sample` key in the `textDictionary`:

```ts
nodes: [
  {
    label: '{{sample}}',
    pathSegment: 'sample',
  },
],
texts: [
  {
    locale: '',
    textDictionary: {
      sample: 'Sample',
    },
  },
  {
    locale: 'en',
    textDictionary: {
      sample: 'Sample',
    },
  },
  {
    locale: 'de',
    textDictionary: {
      sample: 'Beispiel',
    },
  },
],
```

If you are using [localization](https://docs.luigi-project.io/docs/i18n) and translating your page into different languages, you can also add a **{i18n.currentLocale}** parameter to the viewUrl part of your configuration:

```javascript
{
  pathSegment: 'home',
  label: 'Home',
  viewUrl: 'https://example.com/{i18n.currentLocale}/microfrontend.html',
}
  ...
```

The **{i18n.currentLocale}** parameter is replaced by the value of `LuigiI18N.getCurrentLocale()`, for example `https://example.com/en/microfrontend.html`.

The i18n implementation itself should be developed using Angular i18n support. For more information, see the [Angular documentation](https://angular.io/guide/i18n).

### Intent-based navigation between portal micro frontends

Luigi allows you to navigate through micro frontends by using an intent-based navigation model, which is inspired by the [SAP Fiori Launchpad intent-based navigation](https://help.sap.com/viewer/c0fe6b2660754f609482d4bfc5c619b1/1.18/en-US/745586a3468640d48b84ffe0e28fe473.html). This type of navigation removes the need to specify absolute paths to navigate between micro frontends. Rather than directly encoding the full absolute path to navigate to, app developers provide a semantic representation of the path.

This semantic representation is then mapped to the actual path in the Luigi configuration intent mappings. In this way, you do not need to change the absolute path links in all of your micro frontends each time you change your project structure, which makes the handling of navigation links much more resilient to change.

To set up intent-based navigation in the `content-configuration.json` file, follow these steps:

1. Define the `crossNavigation` inbounds in the `content-configuration.json` file of the target micro frontend.
2. Add an IBN target to the nodes that use the inbounds.
3. Define the parent entity that the nodes reference with their `entityType`.
4. Navigate to the target micro frontends with LuigiClient `navigateToIntent` or `navigate`.

#### Step 1 of setting up intent-based navigation: define crossNavigation inbounds in content-configuration.json

Specify the mappings in the `content-configuration.json` file of the target micro frontend under the field
`targetAppConfig['example.app'].crossNavigation.inbounds` as follows:

```javascript
 "targetAppConfig": {
   "example.app": {
      "crossNavigation": {
            "inbounds" : {
                "someView1": {
                        "semanticObject": "Templates",
                        "action": "view"
                },
                "someView2": {
                        "semanticObject": "Settings",
                        "action": "view"
                }
            }
        }
    }
  }
```

The `inbounds` field defines the whole set of semantic representations that can be used in this `content-configuration.json` file.
`someView1` and `someView2` are IDs that distinguish different targets.

#### Step 2 of setting up intent-based navigation: add an IBN target to nodes in content-configuration.json

Define the nodes in the tree of the `content-configuration.json` file where you want to use intent-based navigation. Each node references an inbound ID from `targetAppConfig['example.app'].crossNavigation.inbounds` in a `target` of type `IBN`.
In a use case that uses both `someView1` and `someView2`, the node representation is as follows:

```javascript
 "nodes": [
    {
        "pathSegment": "templates",
        "label": "Templates",
        "entityType" : "project",
        "urlSuffix": "/#/templates",
        // define target here
        "target": {
          "type": "IBN",
          "inboundId": "someView1"
       }
    },
    {
        "pathSegment": "settings",
        "label": "Settings",
        "entityType" : "project",
        "urlSuffix": "/#/settings",
        // define target here
        "target": {
          "type": "IBN",
          "inboundId": "someView2"
       }
    }
]
```

The `entityType` of the node refers to the parent entity (here: `project`), from which the global path is built dynamically.

The resulting `content-configuration.json` file for intent-based navigation looks as follows:

```ts
const contentConfiguration: ContentConfiguration = {
  name: 'example',
  luigiConfigFragment: {
    data: {
      viewGroup: {
        preloadSuffix: '/#/preload',
      },
      nodeDefaults: {},
      nodes: [
        {
          pathSegment: 'templates',
          label: 'Templates',
          entityType: 'project',
          urlSuffix: '/#/templates',
          // define target here
          target: {
            type: 'IBN',
            inboundId: 'someView1',
          },
        },
        {
          pathSegment: 'settings',
          label: 'Settings',
          entityType: 'project',
          urlSuffix: '/#/settings',
          // define target here
          target: {
            type: 'IBN',
            inboundId: 'someView2',
          },
        },
      ],
      targetAppConfig: {
        _version: '1.13.0',
        'example.integration': {
          navMode: 'inplace',
          urlTemplateId: 'urltemplate.url',
          urlTemplateParams: {
            query: {},
          },
        },
        'example.app': {
          crossNavigation: {
            inbounds: {
              // define semantic representations (inbounds) here
              someView1: {
                semanticObject: 'Templates',
                action: 'view',
              },
              someView2: {
                semanticObject: 'Settings',
                action: 'view',
              },
            },
          },
        },
      },
    },
  },
};
```

`someView1` and `someView2` are used only as IDs on node level and are defined only in the `crossNavigation` section of the configuration.

#### Step 3 of setting up intent-based navigation: define the parent entity of the IBN nodes

Links are built using a semantic object and an action, which together represent a high-level abstraction of the specific path. The path is built as a concatenation of the global path of the parent entity and the node's own `pathSegment`.

In the intent-based navigation example, the nodes with `entityType` `project` reference `project` as their parent entity.
If `project` is defined as follows, anywhere else in the `content-configuration.json` files:

```javascript
// rest of configuration is hidden for readability
...
   "nodes": [
              {
                  "pathSegment": "projects",
                  "label": "Projects",
                  "children": [
                    {
                      "pathSegment": ":projectId",
                      "defineEntity": {
                        "id": "project"
                      }
                    }
                  ]
              }
   ]
...
```

... then the resulting paths built with the defined intents are:

```
/projects/:projectId/templates
/projects/:projectId/settings
```

#### Step 4 of setting up intent-based navigation: navigate with LuigiClient navigateToIntent

To navigate to either of these micro frontends using intents, use the Luigi built-in functionality. To navigate to the templates micro frontend (inbound `someView1`, semantic object `Templates`, action `view`):

```javascript
import LuigiClient from '@luigi-project/client';

// alternative 1 -> the call internally resolves to a navigation to `/projects/:projectId/templates`
LuigiClient.linkManager().navigateToIntent('Templates-view', {
  projectId: 'pr2',
});
// alternative 2 -> the call internally resolves to a navigation to `/projects/:projectId/templates`
LuigiClient.linkManager().navigate('#?intent=Templates-view?projectId=pr2');
```

To navigate to the settings micro frontend (inbound `someView2`, semantic object `Settings`, action `view`), you can use:

```javascript
// alternative 1 -> the call internally resolves to a navigation to `/projects/:projectId/settings`
LuigiClient.linkManager().navigateToIntent('Settings-view', {
  projectId: 'pr2',
});
// alternative 2 -> the call internally resolves to a navigation to `/projects/:projectId/settings`
LuigiClient.linkManager().navigate('#?intent=Settings-view?projectId=pr2');

//alternative 1 and 2 can be used interchangeably.
```
