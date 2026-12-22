# Portal UI Library

![Build Status](https://github.com/openmfp/portal-ui-lib/actions/workflows/pipeline.yaml/badge.svg)
[![REUSE status](https://api.reuse.software/badge/github.com/openmfp/portal-ui-lib)](https://api.reuse.software/info/github.com/openmfp/portal-ui-lib)

The `@openmfp/portal-ui-lib` library helps you set up an Angular project that consumes [Luigi](https://luigi-project.io/) configuration.

The main features of the library are:

- It enables dynamic Luigi configuration consumption in a micro frontend.
- It provides authentication capabilities with an Auth Server.
- It supports dynamic development by embedding your locally running micro frontend into a Luigi frame.

## Table of Contents

- [Portal UI Library](#portal-ui-library)
  - [Table of Contents](#table-of-contents)
  - [Set up an Angular portal with portal-ui-lib](#set-up-an-angular-portal-with-portal-ui-lib)
    - [Step 1 of setting up the portal: install portal-ui-lib and the Luigi npm dependencies](#step-1-of-setting-up-the-portal-install-portal-ui-lib-and-the-luigi-npm-dependencies)
    - [Step 2 of setting up the portal: copy the Luigi core and portal-ui-lib assets in angular.json](#step-2-of-setting-up-the-portal-copy-the-luigi-core-and-portal-ui-lib-assets-in-angularjson)
    - [Step 3 of setting up the portal: register providePortal and bootstrap PortalComponent in main.ts](#step-3-of-setting-up-the-portal-register-provideportal-and-bootstrap-portalcomponent-in-maints)
    - [Step 4 of setting up the portal: add the Luigi script, styles and app-portal tag to index.html](#step-4-of-setting-up-the-portal-add-the-luigi-script-styles-and-app-portal-tag-to-indexhtml)
    - [Step 5 of setting up the portal: implement the custom services](#step-5-of-setting-up-the-portal-implement-the-custom-services)
    - [Step 6 of setting up the portal: configure the proxy for /rest calls to portal-server-lib](#step-6-of-setting-up-the-portal-configure-the-proxy-for-rest-calls-to-portal-server-lib)
    - [Step 7 of setting up the portal: run the portal UI locally with portal-server-lib](#step-7-of-setting-up-the-portal-run-the-portal-ui-locally-with-portal-server-lib)
  - [Local extension development with portal-ui-lib: set up a local instance of your application](#local-extension-development-with-portal-ui-lib-set-up-a-local-instance-of-your-application)
  - [Node.js and npm requirements for portal-ui-lib](#nodejs-and-npm-requirements-for-portal-ui-lib)
  - [Contributing to openMFP portal-ui-lib](#contributing-to-openmfp-portal-ui-lib)
  - [Code of Conduct for contributing to openMFP portal-ui-lib](#code-of-conduct-for-contributing-to-openmfp-portal-ui-lib)
  - [Licensing of openMFP portal-ui-lib](#licensing-of-openmfp-portal-ui-lib)

## Set up an Angular portal with portal-ui-lib

To set up an Angular portal with `@openmfp/portal-ui-lib`, follow these steps in order:

1. [Install `@openmfp/portal-ui-lib` and the Luigi npm dependencies](#step-1-of-setting-up-the-portal-install-portal-ui-lib-and-the-luigi-npm-dependencies).
2. [Copy the Luigi core and portal-ui-lib assets in `angular.json`](#step-2-of-setting-up-the-portal-copy-the-luigi-core-and-portal-ui-lib-assets-in-angularjson).
3. [Register `providePortal` and bootstrap `PortalComponent` in `main.ts`](#step-3-of-setting-up-the-portal-register-provideportal-and-bootstrap-portalcomponent-in-maints).
4. [Add the Luigi script, the Luigi styles and the `<app-portal>` tag to `index.html`](#step-4-of-setting-up-the-portal-add-the-luigi-script-styles-and-app-portal-tag-to-indexhtml).
5. [Implement the custom services](#step-5-of-setting-up-the-portal-implement-the-custom-services).
6. [Configure the proxy for `/rest` calls to portal-server-lib](#step-6-of-setting-up-the-portal-configure-the-proxy-for-rest-calls-to-portal-server-lib).
7. [Run the portal UI locally with portal-server-lib](#step-7-of-setting-up-the-portal-run-the-portal-ui-locally-with-portal-server-lib).

### Step 1 of setting up the portal: install portal-ui-lib and the Luigi npm dependencies

When you set up an Angular portal with `@openmfp/portal-ui-lib`, add the `@openmfp/portal-ui-lib` dependency to the `package.json` of your project. Also add the following dependencies in versions that are compatible with `@openmfp/portal-ui-lib`:

- `@luigi-project/core`
- `@luigi-project/plugin-auth-oauth2`

Add any other dependencies that your project requires as well.

### Step 2 of setting up the portal: copy the Luigi core and portal-ui-lib assets in angular.json

When you set up an Angular portal with `@openmfp/portal-ui-lib`, configure the Angular build process in the `angular.json` file so that it copies the following content into the project assets:

- the content of the Luigi core project (`node_modules/@luigi-project/core`) to `/luigi-core`
- the assets of the `@openmfp/portal-ui-lib` library (`node_modules/@openmfp/portal-ui-lib/assets/`) to `/assets/`

```
{
  // ... the rest of the angular.json configuration

  "assets": [
    {
      "glob": "**",
      "input": "node_modules/@luigi-project/core",
      "output": "/luigi-core"
    },
    {
      "glob": "**",
      "input": "node_modules/@openmfp/portal-ui-lib/assets/",
      "output": "/assets/"
    }
    // ... other configured assets
  ]
}
```

### Step 3 of setting up the portal: register providePortal and bootstrap PortalComponent in main.ts

When you set up an Angular portal with `@openmfp/portal-ui-lib`, import `providePortal` and bootstrap the `PortalComponent` in your `main.ts` file:

1. Call the `providePortal(portalOptions)` method inside the `providers` section of the application configuration. The method takes a `PortalOptions` object as an argument.
2. List `providePortal(portalOptions)` after any app-specific routing providers (for example `provideRouter(appRoutes)`) in the `providers` array. This order is important.

The result may look like the following example. `AnyRequiredModule` is a placeholder for the modules that your application requires:

```ts
import { appRoutes } from './app/app-routes';
import { importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  PortalComponent,
  PortalOptions,
  providePortal,
} from '@openmfp/portal-ui-lib';

const portalOptions: PortalOptions = {
  // ... portal options
};

bootstrapApplication(PortalComponent, {
  providers: [
    provideRouter(appRoutes),
    importProvidersFrom(AnyRequiredModule), // replace with your modules
    providePortal(portalOptions),

    // ... any other providers imports
  ],
});
```

### Step 4 of setting up the portal: add the Luigi script, styles and app-portal tag to index.html

When you set up an Angular portal with `@openmfp/portal-ui-lib`, update the `index.html` file of your project so that the portal works. The file must include:

- the `/luigi-core/luigi.js` script,
- the `/luigi-core/luigi_horizon.css` styles,
- the `<app-portal></app-portal>` HTML tag inside the HTML body.

The following is an example `index.html` file:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>App</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="/luigi-core/luigi_horizon.css" />
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <script src="/luigi-core/luigi.js"></script>
    <app-portal></app-portal>
  </body>
</html>
```

### Step 5 of setting up the portal: implement the custom services

When you set up an Angular portal with `@openmfp/portal-ui-lib`, you can implement custom services. The `@openmfp/portal-ui-lib` library comes with a set of services that you can implement to customize the behavior of your Angular portal.
Visit the [Frontend configuration - Extended Guide](https://openmfp.org/documentation/extended-guide/frontend-configuration/)
to get familiar with the configuration options and how to use them.

### Step 6 of setting up the portal: configure the proxy for /rest calls to portal-server-lib

When you set up an Angular portal with `@openmfp/portal-ui-lib`, configure a proxy for the backend calls. The `@openmfp/portal-ui-lib` frontend executes REST calls to `"/rest/**"` against a backend that runs with the library [portal-server-lib](https://github.com/openmfp/portal-server-lib?tab=readme-ov-file#portal-server-library).
For these calls to reach your backend, you need to provide a `proxy.config.json` file. Set `"target"` to the URL and port on which your portal-server-lib backend is running, for example `"target": "http://localhost:3000"`.

```json
{
  "/rest/**": {
    "target": "http://localhost:3000",
    "secure": false,
    "logLevel": "debug",
    "changeOrigin": true
  }
}
```

Reference the `proxy.config.json` file in the `serve` section of the `angular.json` file, using the `proxyConfig` option:

```json
{
  "serve": {
    "builder": "@angular-devkit/build-angular:dev-server",
    "options": {
      "proxyConfig": "proxy.config.json"
    },
    "configurations": {
      "production": {
        "browserTarget": "build:production"
      },
      "development": {
        "browserTarget": "build:development"
      }
    },
    "defaultConfiguration": "development"
  }
}
```

### Step 7 of setting up the portal: run the portal UI locally with portal-server-lib

After you have installed `@openmfp/portal-ui-lib` and configured `angular.json`, `main.ts`, `index.html` and `proxy.config.json`, you can check your integration with the library by running your local application:

1. Run the local server part of the portal, which is built with portal-server-lib. Follow the instructions in the [portal-server-lib README](https://github.com/openmfp/portal-server-lib?tab=readme-ov-file#portal-server-library).
2. Once the server is running, execute your UI start script, for example `ng serve --port 4300`.

portal-server-lib expects the frontend on the default localhost port `4300`. If you use another port, set the environment variable `FRONTEND_PORT=<your port>` for the server and restart the server.

## Local extension development with portal-ui-lib: set up a local instance of your application

For local extension development with `@openmfp/portal-ui-lib`, you can set up a local instance of your application.
This allows you to thoroughly test your application before you release it to production.
Follow our [local setup guide](./docs/readme-local-setup.md) for this task.

## Node.js and npm requirements for portal-ui-lib

A portal built with `@openmfp/portal-ui-lib` requires an installation of Node.js and npm.
Check the [package.json](package.json) of the portal-ui-lib repository for the required Node.js version and dependencies.

## Contributing to openMFP portal-ui-lib

Refer to the [CONTRIBUTING.md](CONTRIBUTING.md) file in the portal-ui-lib repository for instructions on how to contribute to openMFP.

## Code of Conduct for contributing to openMFP portal-ui-lib

Refer to the [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) file in the portal-ui-lib repository for information on the expected Code of Conduct for contributing to openMFP.

## Licensing of openMFP portal-ui-lib

Copyright 2025 SAP SE or an SAP affiliate company and openMFP contributors. Please see our [LICENSE](LICENSE) for copyright and license information of portal-ui-lib. Detailed information including third-party components and their licensing/copyright information is available [via the REUSE tool](https://api.reuse.software/info/github.com/openmfp/portal-ui-lib).

<p align="center"><img alt="Bundesministerium für Wirtschaft und Energie (BMWE)-EU funding logo" src="https://apeirora.eu/assets/img/BMWK-EU.png" width="400"/></p>
