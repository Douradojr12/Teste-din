
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "description": string,"id": string,"name": string,"sort": number
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id": string,"name": string,"sort"?: number
                  }
                  Update: {
                    "description"?: string,"id"?: string,"name"?: string,"sort"?: number
                  }
                  Relationships: [
                    
                  ]
                },"cook_history": {
                  Row: {
                    "cooked_at": string,"id": number,"recipe_id": string,"servings": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cooked_at"?: string,"id"?: never,"recipe_id": string,"servings"?: number,"user_id": string
                  }
                  Update: {
                    "cooked_at"?: string,"id"?: never,"recipe_id"?: string,"servings"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cook_history_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "cook_history_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cook_history_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"favorites": {
                  Row: {
                    "created_at": string,"recipe_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"recipe_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"recipe_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favorites_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "favorites_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favorites_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ingredients": {
                  Row: {
                    "aliases": (string)[],"allergens": (string)[],"carbs_g": number | null,"created_at": string,"diet_flags": (string)[],"fat_g": number | null,"fiber_g": number | null,"id": string,"kcal": number | null,"name": string,"plural": string | null,"price_per_kg": number | null,"price_updated_at": string | null,"protein_g": number | null,"shopping_section": string,"source": Database["public"]['Enums']["nutrient_source"],"source_ref": string,"unit_grams": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aliases"?: (string)[],"allergens"?: (string)[],"carbs_g"?: number | null,"created_at"?: string,"diet_flags"?: (string)[],"fat_g"?: number | null,"fiber_g"?: number | null,"id": string,"kcal"?: number | null,"name": string,"plural"?: string | null,"price_per_kg"?: number | null,"price_updated_at"?: string | null,"protein_g"?: number | null,"shopping_section": string,"source": Database["public"]['Enums']["nutrient_source"],"source_ref": string,"unit_grams"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "aliases"?: (string)[],"allergens"?: (string)[],"carbs_g"?: number | null,"created_at"?: string,"diet_flags"?: (string)[],"fat_g"?: number | null,"fiber_g"?: number | null,"id"?: string,"kcal"?: number | null,"name"?: string,"plural"?: string | null,"price_per_kg"?: number | null,"price_updated_at"?: string | null,"protein_g"?: number | null,"shopping_section"?: string,"source"?: Database["public"]['Enums']["nutrient_source"],"source_ref"?: string,"unit_grams"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"meal_plan_items": {
                  Row: {
                    "day": number,"id": string,"plan_id": string,"recipe_id": string,"servings": number,"slot": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day": number,"id"?: string,"plan_id": string,"recipe_id": string,"servings"?: number,"slot": string
                  }
                  Update: {
                    "day"?: number,"id"?: string,"plan_id"?: string,"recipe_id"?: string,"servings"?: number,"slot"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meal_plan_items_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "meal_plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "meal_plan_items_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "meal_plan_items_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"meal_plans": {
                  Row: {
                    "checked_items": (string)[],"created_at": string,"id": string,"user_id": string,"week_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_items"?: (string)[],"created_at"?: string,"id"?: string,"user_id": string,"week_start": string
                  }
                  Update: {
                    "checked_items"?: (string)[],"created_at"?: string,"id"?: string,"user_id"?: string,"week_start"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "meal_plans_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount_cents": number,"created_at": string,"id": string,"paid_at": string | null,"provider": string,"provider_payment_id": string,"status": string,"subscription_id": string | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"created_at"?: string,"id"?: string,"paid_at"?: string | null,"provider"?: string,"provider_payment_id": string,"status": string,"subscription_id"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "amount_cents"?: number,"created_at"?: string,"id"?: string,"paid_at"?: string | null,"provider"?: string,"provider_payment_id"?: string,"status"?: string,"subscription_id"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"plans": {
                  Row: {
                    "active": boolean,"description": string,"features": (string)[],"highlight": boolean,"id": string,"interval_months": number,"name": string,"price_cents": number,"sort": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"description"?: string,"features"?: (string)[],"highlight"?: boolean,"id": string,"interval_months": number,"name": string,"price_cents": number,"sort"?: number,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"description"?: string,"features"?: (string)[],"highlight"?: boolean,"id"?: string,"interval_months"?: number,"name"?: string,"price_cents"?: number,"sort"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string,"marketing_opt_in": boolean,"onboarding_completed": boolean,"role": Database["public"]['Enums']["user_role"],"terms_accepted_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name"?: string,"id": string,"marketing_opt_in"?: boolean,"onboarding_completed"?: boolean,"role"?: Database["public"]['Enums']["user_role"],"terms_accepted_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string,"marketing_opt_in"?: boolean,"onboarding_completed"?: boolean,"role"?: Database["public"]['Enums']["user_role"],"terms_accepted_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"ratings": {
                  Row: {
                    "comment": string | null,"created_at": string,"recipe_id": string,"stars": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comment"?: string | null,"created_at"?: string,"recipe_id": string,"stars": number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "comment"?: string | null,"created_at"?: string,"recipe_id"?: string,"stars"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ratings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_categories": {
                  Row: {
                    "category_id": string,"recipe_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"recipe_id": string
                  }
                  Update: {
                    "category_id"?: string,"recipe_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_categories_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_categories_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "recipe_categories_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_details": {
                  Row: {
                    "recipe_id": string,"shelf_life": string,"storage": string,"substitutions": NonNullable<Json>,"tips": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "recipe_id": string,"shelf_life"?: string,"storage"?: string,"substitutions"?: NonNullable<Json>,"tips"?: (string)[]
                  }
                  Update: {
                    "recipe_id"?: string,"shelf_life"?: string,"storage"?: string,"substitutions"?: NonNullable<Json>,"tips"?: (string)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_details_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: true
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "recipe_details_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: true
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_ingredients": {
                  Row: {
                    "grams": number,"group_name": string | null,"id": string,"ingredient_id": string,"note": string | null,"optional": boolean,"position": number,"quantity": number,"recipe_id": string,"unit": string
                  }
                  ComputedFields: never
                  Insert: {
                    "grams": number,"group_name"?: string | null,"id"?: string,"ingredient_id": string,"note"?: string | null,"optional"?: boolean,"position": number,"quantity": number,"recipe_id": string,"unit": string
                  }
                  Update: {
                    "grams"?: number,"group_name"?: string | null,"id"?: string,"ingredient_id"?: string,"note"?: string | null,"optional"?: boolean,"position"?: number,"quantity"?: number,"recipe_id"?: string,"unit"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_ingredients_ingredient_id_fkey"
      columns: ["ingredient_id"]
isOneToOne: false
      referencedRelation: "ingredients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_ingredients_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "recipe_ingredients_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_steps": {
                  Row: {
                    "id": string,"position": number,"recipe_id": string,"text": string,"timer_seconds": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"position": number,"recipe_id": string,"text": string,"timer_seconds"?: number | null
                  }
                  Update: {
                    "id"?: string,"position"?: number,"recipe_id"?: string,"text"?: string,"timer_seconds"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_steps_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "recipe_steps_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_views": {
                  Row: {
                    "id": number,"recipe_id": string,"user_id": string | null,"viewed_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"recipe_id": string,"user_id"?: string | null,"viewed_at"?: string
                  }
                  Update: {
                    "id"?: never,"recipe_id"?: string,"user_id"?: string | null,"viewed_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_views_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "recipe_views_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_views_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"recipes": {
                  Row: {
                    "complexity": string,"cook_minutes": number,"cover_tone": string,"created_at": string,"description": string,"difficulty": Database["public"]['Enums']["difficulty"],"featured": boolean,"id": string,"image_alt": string | null,"image_credit": string | null,"image_url": string | null,"is_free": boolean,"methods": (string)[],"occasions": (string)[],"prep_minutes": number,"rest_minutes": number,"search": unknown,"servings": number,"slug": string,"status": Database["public"]['Enums']["recipe_status"],"taste": string,"title": string,"to_taste": (string)[],"updated_at": string,"utensils": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "complexity"?: string,"cook_minutes"?: number,"cover_tone"?: string,"created_at"?: string,"description": string,"difficulty": Database["public"]['Enums']["difficulty"],"featured"?: boolean,"id"?: string,"image_alt"?: string | null,"image_credit"?: string | null,"image_url"?: string | null,"is_free"?: boolean,"methods"?: (string)[],"occasions"?: (string)[],"prep_minutes": number,"rest_minutes"?: number,"search"?: never,"servings": number,"slug": string,"status"?: Database["public"]['Enums']["recipe_status"],"taste": string,"title": string,"to_taste"?: (string)[],"updated_at"?: string,"utensils"?: (string)[]
                  }
                  Update: {
                    "complexity"?: string,"cook_minutes"?: number,"cover_tone"?: string,"created_at"?: string,"description"?: string,"difficulty"?: Database["public"]['Enums']["difficulty"],"featured"?: boolean,"id"?: string,"image_alt"?: string | null,"image_credit"?: string | null,"image_url"?: string | null,"is_free"?: boolean,"methods"?: (string)[],"occasions"?: (string)[],"prep_minutes"?: number,"rest_minutes"?: number,"search"?: never,"servings"?: number,"slug"?: string,"status"?: Database["public"]['Enums']["recipe_status"],"taste"?: string,"title"?: string,"to_taste"?: (string)[],"updated_at"?: string,"utensils"?: (string)[]
                  }
                  Relationships: [
                    
                  ]
                },"site_content": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"subscriptions": {
                  Row: {
                    "cancel_requested_at": string | null,"checkout_url": string | null,"created_at": string,"current_period_end": string | null,"id": string,"plan_id": string,"provider": string,"provider_subscription_id": string | null,"status": Database["public"]['Enums']["subscription_status"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancel_requested_at"?: string | null,"checkout_url"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"id"?: string,"plan_id": string,"provider"?: string,"provider_subscription_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "cancel_requested_at"?: string | null,"checkout_url"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"id"?: string,"plan_id"?: string,"provider"?: string,"provider_subscription_id"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_preferences": {
                  Row: {
                    "allergies": (string)[],"avoid_ingredients": (string)[],"budget_max": number | null,"budget_min": number | null,"complexity": string,"custom_avoid": (string)[],"custom_liked": (string)[],"default_servings": number,"disliked_ingredients": (string)[],"goal": string,"liked_ingredients": (string)[],"max_minutes": number | null,"methods": (string)[],"occasions": (string)[],"portion_size": string,"restrictions": (string)[],"taste": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "allergies"?: (string)[],"avoid_ingredients"?: (string)[],"budget_max"?: number | null,"budget_min"?: number | null,"complexity"?: string,"custom_avoid"?: (string)[],"custom_liked"?: (string)[],"default_servings"?: number,"disliked_ingredients"?: (string)[],"goal"?: string,"liked_ingredients"?: (string)[],"max_minutes"?: number | null,"methods"?: (string)[],"occasions"?: (string)[],"portion_size"?: string,"restrictions"?: (string)[],"taste"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "allergies"?: (string)[],"avoid_ingredients"?: (string)[],"budget_max"?: number | null,"budget_min"?: number | null,"complexity"?: string,"custom_avoid"?: (string)[],"custom_liked"?: (string)[],"default_servings"?: number,"disliked_ingredients"?: (string)[],"goal"?: string,"liked_ingredients"?: (string)[],"max_minutes"?: number | null,"methods"?: (string)[],"occasions"?: (string)[],"portion_size"?: string,"restrictions"?: (string)[],"taste"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_preferences_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"webhook_events": {
                  Row: {
                    "error": string | null,"event_key": string,"id": number,"payload": NonNullable<Json>,"processed_at": string | null,"provider": string,"received_at": string,"resource_id": string,"topic": string
                  }
                  ComputedFields: never
                  Insert: {
                    "error"?: string | null,"event_key": string,"id"?: never,"payload": NonNullable<Json>,"processed_at"?: string | null,"provider": string,"received_at"?: string,"resource_id": string,"topic": string
                  }
                  Update: {
                    "error"?: string | null,"event_key"?: string,"id"?: never,"payload"?: NonNullable<Json>,"processed_at"?: string | null,"provider"?: string,"received_at"?: string,"resource_id"?: string,"topic"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "recipe_nutrition": {
                  Row: {
                    "carbs_g": number | null,"cost_complete": boolean | null,"cost_per_serving": number | null,"fat_g": number | null,"fiber_complete": boolean | null,"fiber_g": number | null,"kcal": number | null,"nutrition_complete": boolean | null,"protein_g": number | null,"recipe_id": string,"servings": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"recipe_rating_summary": {
                  Row: {
                    "ratings_avg": number | null,"ratings_count": number | null,"recipe_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_nutrition"
      referencedColumns: ["recipe_id"]
    },{
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "admin_recipe_metrics":
{ Args: { "days"?: number }; Returns: {
              "cooks": number,"favorites": number,"recipe_id": string,"slug": string,"title": string,"views": number
            }[]
                           },
"expire_subscriptions":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"has_active_subscription":
{ Args: { "uid"?: string }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           }
          }
          Enums: {
            "difficulty": "facil"|"media"|"dificil","nutrient_source": "taco"|"usda"|"rotulo","recipe_status": "draft"|"published","subscription_status": "pending"|"active"|"paused"|"cancelled"|"expired","user_role": "user"|"admin"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "difficulty": ["facil", "media", "dificil"],"nutrient_source": ["taco", "usda", "rotulo"],"recipe_status": ["draft", "published"],"subscription_status": ["pending", "active", "paused", "cancelled", "expired"],"user_role": ["user", "admin"]
          }
        }
} as const
