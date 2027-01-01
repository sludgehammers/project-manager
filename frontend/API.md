# Project Manager API

## A.1 Common contract

Base URL: https://project-manager-api-rhgg.onrender.com/api

POST and PATCH request use the Content-Type: application/json header. The Accept: application/json header is recommended. There is no user authentication or authorization due to the build being a basic prototype focusing on functionality. Positive integer paths and valid identifiers will be used. Invalid request body fields can return error 400. The query and path identifiers are not consistently validated which can cause malformed identifiers giving an error 500, or no returned records. Successful POST requests return a 201 (created record) and the newly created record in the JSON response body, it does not create a location header. The API returns projectId and issueId in JSON responses rather than project_id and issue_id, and all endpoints can return an error 500 for unexpected server or database errors.

## A.2 Resource schemas

| Schema | Fields and Validation |
| --- | --- |
| Project | id: integer; name: string, 100 char limit; description: string, 1000 char limit |
| Issue | id: integer; projectId: integer; title: string, 150 char limit; description: string, 2000 char limit; status: string Enum open, in_progress, closed |
| Comment | id: integer; issueId: integer; author: string, 100 char limit; content: string, 1000 char limit |
| Error | error: string; message: string; Both error and message are required fields. |
| Collections | JSON array of project, issue or comment records. |

## A.3 Endpoints

| Method | Path | Parameters | JSON request field | Response | Errors |
| --- | --- | --- | --- | --- | --- |
| GET | /projects | none | none | 200: Project[] | 500 |
| GET | /projects/{id} | id | none | 200: Project | 404, 500 |
| POST | /projects | none | name, description | 201: Project | 400, 500 |
| PATCH | /projects/{id} | id | name and/or description | 200: Project | 400, 404, 500 |
| DELETE | /projects/{id} | id | none | 204: no body | 500, 404 |
| GET | /issues | projectId (optional) | none | 200: Issue[] | 500 |
| GET | /issues/{id} | id | none | 200: Issue | 500, 404 |
| POST | /issues | none | projectId, title, description | 201: Issue | 400, 404, 500 |
| PATCH | /issues/{id} | id | title, description and/or status | 200: Issue | 400, 404, 409, 500 |
| DELETE | /issues/{id} | id | none | 204: no body | 500, 404 |
| GET | /comments | issueId (optional) | none | 200: Comment[] | 500 |
| GET | /comments/{id} | id | none | 200: Comment | 500, 404 |
| POST | /comments | none | issueId, author, content | 201: Comment | 400, 404, 500 |
| PATCH | /comments/{id} | id | author and/or content | 200: Comment | 400, 404, 500 |
| DELETE | /comments/{id} | id | none | 204: no body | 500, 404 |

Endpoints may meet unexpected server complications and return 500. PATCH requires one permitted field to execute. GET and DELETE requests do not require a body. Parent references can't be edited and missing parents using POST return a 404. For valid identifiers, the listed client error codes will describe the route handlers.

## A.4 json requests and responses

Create project POST /api/projects

```json
{
"name": "Mobile Application",
"description": "Update mobile resolution"
}
```

201 Created: example response

```json
{
"id": 1,
"name": "Mobile Application",
"description": "Update mobile resolution"
}
```

Create issue POST /api/issues

```json
{
"projectId": 1,
"title": "Fix Mobile Resolution",
"description": "Resolution doesn't work on iPhone"
}
```

201 Created: example issue response

```json
{
"id": 1,
"projectId": 1,
"title": "Fix Mobile Resolution",
"description": "Resolution doesn't work on iPhone",
"status": "open"
}
```

Update issue: PATCH /api/issues/1

```json
{
"status": "in_progress"
}
```

Create comment POST /api/comments

```json
{
"issueId": 1,
"author": "David",
"content": "I will look into it"
}
```

201 Created: example comment response

```json
{
"id": 1,
"issueId": 1,
"author": "David",
"content": "I will look into it"
}
```

400 bad request: example error response

```json
{
"error": "VALIDATION_ERROR",
"message": "Invalid project name or description"
}
```

404 not found: example error response

```json
{
"error": "NOT_FOUND",
"message": "Issue not found"
}
```

409 conflict: example error response

```json
{
"error": "CONFLICT",
"message": "Invalid status transition"
}
```

Unsupported media type

No 415 handler currently.

500 internal server error: example error response

```json
{
"error": "INTERNAL_ERROR",
"message": "Unable to retrieve projects"
}
```

The patch responses have the same schemas as the single resource GET commands and DELETE responses give status code 204 returning no JSON body. These examples reflect the rough route contract rather than the exact commands entered into the database. For unexpected failures, comment routes use "SERVER_ERROR". The "INTERNAL_ERROR" is used for server issues, such as renders services being unavailable so the API can't be used.

## A.5 Issue status workflow

When an issue is created it starts as "open". When developers work on fixing an issue, it moves to "in_progress". Once the issue is fixed it becomes "closed". However, if an issue is in progress and work on it has paused it can become open again until work resumes. Closed issues can be reopened if the problem persists. The API will examine and evaluate each action so rules can't be bypassed.

| Current status | Permitted next status | Rejected next status |
| --- | --- | --- |
| open | in_progress; open (unchanged) | closed |
| In_progress | open; closed; in_progress (unchanged) | none |
| closed | open; closed (unchanged) | In_progress |

Requests to set an issue to its current status are accepted, but the status remains unchanged. A 400 error will be returned if the status is unknown. A 409 error will be returned if the error is recognized but does not abide by the rules in the workflow and existing status is unchanged.

## A.6 Limitations

Testing identified a few limitations in the application. T29 returned a 500 internal server error, when 415 unsupported media type was the expected response. This is because the backend does not validate the requests content type. This problem could be resolved through further testing. This can be rectified by creating a middleware which validates the content-type header before processing requests.

Pagination can be introduced to improve scalability by limiting the number of returned records shown per page.

## A.7 Additional reference information and illustrative examples

API URL: http://localhost:3000/api

The paths in A.3 are relative to the base URL. POST requires all listed request fields. Text fields must not be blank. PATCH preserves omitted fields. For successful GET requests, collection routes return a JSON array and individual routes return one object. The single-resource examples in A.4 show the response format for GET (200), POST (201) and PATCH (200). DELETE returns 204 with an empty body.

The following examples supplement the report examples and are illustrative, not recorded test results.

PATCH /api/projects/1: example request

```json
{
  "name": "Updated Mobile Application"
}
```

PATCH /api/comments/1: example request

```json
{
  "content": "Resolution fixed"
}
```

GET /api/projects: example response (200)

```json
[
  {
    "id": 1,
    "name": "Mobile Application",
    "description": "Update mobile resolution"
  }
]
```

GET /api/issues?projectId=1: example response (200)

```json
[
  {
    "id": 1,
    "projectId": 1,
    "title": "Fix Mobile Resolution",
    "description": "Resolution doesn't work on iPhone",
    "status": "open"
  }
]
```

GET /api/comments?issueId=1: example response (200)

```json
[
  {
    "id": 1,
    "issueId": 1,
    "author": "David",
    "content": "I will look into it"
  }
]
```

500 internal server error: example response for comments

```json
{
  "error": "SERVER_ERROR",
  "message": "Failed to retrieve comments"
}
```
