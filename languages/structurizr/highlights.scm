;; --------------------
;; Comments & literals
;; --------------------

(comment) @comment

(boolean_value) @boolean
(number) @number
(string) @string

(class_value) @type
(path_value) @string.special
(url_value) @string.special
(color) @constant

(wildcard_identifier) @constant.builtin

;; -------------
;; Punctuation
;; -------------

[
  "{"
  "}"
] @punctuation.bracket

[
  "="
  "->"
] @operator

;; -------------
;; Keywords
;; -------------
[
  "workspace"
  "extends"
  "!identifiers"
  "!impliedRelationships"
  "!element"
  "!elements"
  "!relationship"
  "!relationships"
  "visibility"
  "public"
  "private"
  "users"
  "read"
  "write"
  "terminology"
  "light"
  "dark"
  "name"
  "description"
  "!docs"
  "!adrs"
  "model"
  "group"
  "person"
  "softwaresystem"
  "container"
  "component"
  "configuration"
  "scope"
  "views"
  "systemlandscape"
  "systemcontext"
  "dynamic"
  "filtered"
  "deployment"
  "custom"
  "image"
  "plantuml"
  "mermaid"
  "kroki"
  "deploymentEnvironment"
  "deploymentNode"
  "deploymentGroup"
  "infrastructureNode"
  "softwareSystemInstance"
  "containerInstance"
  "healthCheck"
  "include"
  "exclude"
  "animation"
  "autolayout"
  "default"
  "title"
  "properties"
  "styles"
  "theme"
  "themes"
  "element"
  "relationship"
  "tag"
  "tags"
  "url"
] @keyword

; autolayout directions
[
  "lr"
  "rl"
  "tb"
  "bt"
] @keyword

;; --------------------
;; Identifiers / names
;; --------------------

; Generic identifiers = variables / symbols
(identifier) @variable

; Accessor (i.e. object.property)
(dotted_identifier
  (identifier) @type)

; Variables defined in the model
(variable_declaration
  name: (identifier) @variable)

; Relation endpoints
(relation_statement
  source: (relation_identifier) @type
  target: (relation_identifier) @type
  relation: (string) @string.special)

(shorthand_relation_statement
  target: (relation_identifier) @type
  relation: (string) @string.special)

(remove_relation_statement
  target: (relation_identifier) @type)

(dynamic_relation_statement
  order: (relation_order) @number
  source: (relation_identifier) @type
  target: (relation_identifier) @type
  relation: (string) @string.special)

[
  "->"
  "-/>"
] @operator

; Element & relationship styles – property keys
(element_property
  key: (identifier) @property)

; Tags
(tag_declaration
  (string) @constant)

(tags_declaration
  (string) @constant)

; Theme names / paths
(theme_value
  (string) @string.special)

;; --------------------
;; High-level constructs
;; --------------------

(workspace_declaration
  "workspace" @keyword
  (string) @string)

(implied_relationships_statement
  "!impliedRelationships" @keyword
  (boolean_value) @constant.builtin)

(element_override_declaration "!element" @keyword)
(elements_override_declaration "!elements" @keyword)
(relationship_override_declaration "!relationship" @keyword)
(relationships_override_declaration "!relationships" @keyword)

(visibility_statement
  "visibility" @keyword
  (visibility_value) @keyword)

(users_declaration "users" @keyword)
(user_statement
  username: (identifier) @variable
  (user_role) @keyword)

(terminology_declaration "terminology" @keyword)
(terminology_statement
  key: (identifier) @property
  value: (string) @string)

(light_declaration "light" @keyword)
(dark_declaration "dark" @keyword)

(model_declaration
  "model" @keyword)

(configuration_declaration
  "configuration" @keyword)

(views_declaration
  "views" @keyword)

(styles_declaration
  "styles" @keyword)

(system_landscape_view_declaration
  "systemlandscape" @keyword)

(system_context_view_declaration
  "systemcontext" @keyword
  context: (identifier) @type)

(container_view_declaration
  "container" @keyword
  context: (identifier) @type)

(component_view_declaration
  "component" @keyword
  context: (identifier) @type)

(dynamic_view_declaration
  "dynamic" @keyword
  scope: (_) @type)

(filtered_view_declaration
  "filtered" @keyword
  base: (string) @type
  (filtered_view_mode) @keyword)

(deployment_view_declaration
  "deployment" @keyword
  environment: (string) @type)

(custom_view_declaration
  "custom" @keyword)

(image_view_declaration
  "image" @keyword
  scope: (_) @type)

(plantuml_statement "plantuml" @keyword (path_value) @string.special)
(mermaid_statement "mermaid" @keyword (path_value) @string.special)
(kroki_statement "kroki" @keyword (path_value) @string.special)
(image_statement "image" @keyword (path_value) @string.special)

(deployment_environment_declaration
  "deploymentEnvironment" @keyword
  name: (string) @string)

(deployment_node_declaration
  "deploymentNode" @keyword
  name: (string) @string)

(infrastructure_node_declaration
  "infrastructureNode" @keyword
  name: (string) @string)

(software_system_instance_declaration
  "softwareSystemInstance" @keyword
  identifier: (identifier) @type)

(container_instance_declaration
  "containerInstance" @keyword
  identifier: (identifier) @type)

(deployment_group_declaration
  "deploymentGroup" @keyword
  name: (string) @string)

(health_check_declaration
  "healthCheck" @keyword
  name: (string) @string
  url: (url_value) @string.special)

(title_statement
  "title" @keyword
  (string) @string)

(properties_declaration
  "properties" @keyword)

(property_statement
  key: (property_key) @property)

(group_declaration
  "group" @keyword
  name: (string) @string)

(person_declaration
  "person" @keyword
  name: (string) @string)

(software_system_declaration
  "softwaresystem" @keyword
  name: (string) @string)

(container_declaration
  "container" @keyword
  name: (string) @string)

(component_declaration
  "component" @keyword
  name: (string) @string)

;; --------------------
;; View-level statements
;; --------------------

(include_statement
  "include" @keyword
  [
    (identifier)
    (dotted_identifier)
    (wildcard_identifier)
  ] @variable)

(exclude_statement
  "exclude" @keyword
  [
    (identifier)
    (dotted_identifier)
  ] @variable)

(animation_declaration
  "animation" @keyword)

(animation_step
  (identifier) @variable)

(autolayout_statement
  "autolayout" @keyword
  (autolayout_value) @keyword
  (number)? @number
  (number)? @number)

(default_statement
  "default" @keyword)

(description_statement
  "description" @keyword
  (string) @string)

(url_declaration
  "url" @keyword
  (url_value) @string.special)

(docs_statement
  "!docs" @keyword
  (path_value) @string.special)

(adrs_statement
  "!adrs" @keyword
  (path_value) @string.special)

(include_file_statement
  "!include" @keyword
  [
    (path_value)
    (url_value)
  ] @string.special)
